"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { FiArrowLeft } from "react-icons/fi";
import Button from "@/components/general-components/Button";
import EmptyState from "@/components/general-components/EmptyState";
import GameResult from "@/components/games/GameResult";
import type { Game } from "@/components/games/useGame";
import type { GameSlug } from "@/types/games/Game";
import { GAMES, formatPoints } from "@/utils/games/games";

const DIFFICULTY = { EASY: "Fácil", MEDIUM: "Media", HARD: "Difícil" } as const;

interface GameShellProps<V, S> {
    slug: GameSlug;
    game: Game<V, S>;
    rules: ReactNode;
    /** Tablero de la ronda abierta o recién cerrada. */
    children: ReactNode;
    /** Repaso de las respuestas, para la pantalla final. */
    review?: ReactNode;
}

/** Marco común de los juegos: título, reglas, avance, errores y pantalla final. */
export default function GameShell<V, S>({ slug, game, rules, children, review }: GameShellProps<V, S>) {
    const { status, play, reveal, error, retry } = game;
    const round = reveal ? reveal.position : play?.currentRound ?? 0;

    return (
        <div className="container py-8 sm:py-12">
            <Link href="/juegos" className="inline-flex items-center gap-2 text-body-sm text-text-secondary hover:text-text-primary">
                <FiArrowLeft className="size-4" aria-hidden="true" /> Juegos
            </Link>
            <header className="mt-4 flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
                <h1 className="text-display-md text-text-primary">{GAMES[slug].name}</h1>
                {play && (status === "playing" || reveal) && (
                    <p className="text-body-sm tabular-nums text-text-secondary">
                        {play.totalRounds > 1 && <>Ronda {round + 1} de {play.totalRounds}{!reveal && play.difficulty && ` · ${DIFFICULTY[play.difficulty]}`} · </>}
                        {formatPoints(play.score)}
                    </p>
                )}
            </header>
            <details className="mt-3 max-w-2xl text-body-sm text-text-secondary">
                <summary className="w-fit cursor-pointer text-accent-ink">Cómo se juega</summary>
                <div className="mt-2 space-y-2">{rules}</div>
            </details>

            <div className="mt-6">
                <p role="alert" className="text-body-sm text-status-error empty:hidden [&:not(:empty)]:mb-4">{error}</p>
                {status === "loading" ? (
                    <p role="status" className="py-24 text-center text-body-sm text-text-tertiary">Preparando el reto…</p>
                ) : status === "unavailable" ? (
                    <EmptyState title="No disponible hoy" description="No pudimos preparar este reto. Probá con otro juego; tu racha no se corta." />
                ) : status === "error" ? (
                    <EmptyState title="No pudimos abrir el juego" description="Revisá tu conexión. Tu avance está guardado." action={<Button variant="secondary" onClick={retry}>Reintentar</Button>} />
                ) : status === "finished" && play && !reveal ? (
                    <GameResult play={play}>{review}</GameResult>
                ) : (
                    children
                )}
            </div>
        </div>
    );
}
