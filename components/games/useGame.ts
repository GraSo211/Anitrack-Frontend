"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { GameSlug, Play, RoundSummary, Submission } from "@/types/games/Game";

type Status = "loading" | "playing" | "finished" | "unavailable" | "error";
interface Started<V, S> {
    status: Status;
    play: Play<V, S> | null;
}

const NO_CONNECTION = "Sin conexión. Tu respuesta sigue acá: probá de nuevo.";

/** One request per game: two at once from a new browser would create two guests. */
const starting = new Map<GameSlug, Promise<Started<unknown, unknown>>>();

function start(slug: GameSlug) {
    const current = starting.get(slug);
    if (current) return current;
    const request = (async (): Promise<Started<unknown, unknown>> => {
        try {
            const response = await fetch(`/api/games/${slug}/play`, { method: "POST" });
            if (response.status === 409) return { status: "unavailable", play: null };
            if (!response.ok) return { status: "error", play: null };
            const play: Play = await response.json();
            return { status: play.finished ? "finished" : "playing", play };
        } catch {
            return { status: "error", play: null };
        }
    })().finally(() => starting.delete(slug));
    starting.set(slug, request);
    return request;
}

export interface Game<V, S> {
    status: Status;
    play: Play<V, S> | null;
    /** Ronda recién cerrada, para mostrar la respuesta antes de seguir. */
    reveal: RoundSummary<V, S> | null;
    submitting: boolean;
    error: string | null;
    submit: (submission: Submission) => Promise<boolean>;
    next: () => void;
    retry: () => void;
}

/** Partida de hoy: la abre o la retoma, envía respuestas y guarda lo que devuelve el servidor. */
export function useGame<V = unknown, S = unknown>(slug: GameSlug): Game<V, S> {
    const [{ status, play }, setState] = useState<Started<V, S>>({ status: "loading", play: null });
    const [reveal, setReveal] = useState<RoundSummary<V, S> | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [opened, setOpened] = useState(0);
    const busy = useRef(false);
    /** Envío sin respuesta: si se repite igual, lleva el mismo id para no contar dos veces. */
    const pending = useRef<{ key: string; requestId: string } | null>(null);

    useEffect(() => {
        let active = true;
        start(slug).then((started) => {
            if (active) setState(started as Started<V, S>);
        });
        return () => {
            active = false;
        };
    }, [slug, opened]);

    const retry = useCallback(() => {
        setError(null);
        setReveal(null);
        setState({ status: "loading", play: null });
        setOpened((n) => n + 1);
    }, []);

    const submit = useCallback(
        async (submission: Submission) => {
            if (busy.current || !play) return false;
            busy.current = true;
            setSubmitting(true);
            setError(null);

            const key = JSON.stringify([play.playId, play.currentRound, submission]);
            if (pending.current?.key !== key) pending.current = { key, requestId: crypto.randomUUID() };
            const { requestId } = pending.current;

            try {
                const response = await fetch(`/api/games/plays/${play.playId}/submit`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ requestId, round: play.currentRound, ...submission }),
                });
                if (response.status >= 500) throw new Error(`status ${response.status}`);
                pending.current = null;
                if (!response.ok) {
                    const body: { error?: string } = await response.json().catch(() => ({}));
                    // 409: la partida avanzó en otra pestaña o terminó el día; se vuelve a leer
                    if (response.status === 409) retry();
                    setError(body.error ?? "No se pudo enviar la respuesta");
                    return false;
                }
                const next: Play<V, S> = await response.json();
                if (next.lastResult?.roundClosed) {
                    setReveal(next.summary.find((round) => round.position === play.currentRound) ?? null);
                }
                setState({ status: next.finished ? "finished" : "playing", play: next });
                return true;
            } catch {
                setError(NO_CONNECTION);
                return false;
            } finally {
                busy.current = false;
                setSubmitting(false);
            }
        },
        [play, retry]
    );

    const next = useCallback(() => setReveal(null), []);

    return { status, play, reveal, submitting, error, submit, next, retry };
}
