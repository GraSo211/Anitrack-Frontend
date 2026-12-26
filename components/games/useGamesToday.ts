"use client";

import { useCallback, useEffect, useState } from "react";
import type { GamesToday } from "@/types/games/Game";

const HOUR = 3_600_000;
const MAX_TIMEOUT = 2 ** 31 - 1;

/** Estado de los juegos de hoy para este jugador. Se actualiza solo al empezar un día nuevo. */
export function useGamesToday() {
    const [today, setToday] = useState<GamesToday | null>(null);
    /** Hasta la 01:00 los puntajes de ayer todavía pueden pasar a una cuenta. */
    const [gracePeriod, setGracePeriod] = useState(false);
    const [failed, setFailed] = useState(false);
    const [attempt, setAttempt] = useState(0);

    const retry = useCallback(() => {
        setFailed(false);
        setAttempt((n) => n + 1);
    }, []);

    useEffect(() => {
        const request = new AbortController();
        fetch("/api/games/today", { signal: request.signal })
            .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
            .then((data: GamesToday) => {
                setToday(data);
                setGracePeriod(new Date(data.nextReset).getTime() - Date.now() > 23 * HOUR);
            })
            .catch(() => {
                if (!request.signal.aborted) setFailed(true);
            });
        return () => request.abort();
    }, [attempt]);

    useEffect(() => {
        if (!today) return;
        const remaining = new Date(today.nextReset).getTime() - Date.now();
        // si el reloj del dispositivo adelanta, vuelve a preguntar cada tanto sin insistir
        const timer = setTimeout(retry, remaining > 0 ? Math.min(remaining + 1000, MAX_TIMEOUT) : 30_000);
        // con la pestaña dormida los temporizadores se atrasan
        const onVisible = () => {
            if (document.visibilityState === "visible" && Date.now() >= new Date(today.nextReset).getTime()) retry();
        };
        document.addEventListener("visibilitychange", onVisible);
        return () => {
            clearTimeout(timer);
            document.removeEventListener("visibilitychange", onVisible);
        };
    }, [today, retry]);

    return { today, gracePeriod, failed, retry, version: attempt };
}
