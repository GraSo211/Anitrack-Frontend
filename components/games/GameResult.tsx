"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { FiShare2 } from "react-icons/fi";
import Button from "@/components/general-components/Button";
import { useSession } from "@/components/general-components/useSession";
import Countdown from "@/components/games/Countdown";
import RankingPanel from "@/components/games/RankingPanel";
import { useGamesToday } from "@/components/games/useGamesToday";
import type { Play } from "@/types/games/Game";
import { GAMES, MAX_SCORE, formatPoints } from "@/utils/games/games";
import { shareResult } from "@/utils/games/shareResult";

interface GameResultProps {
    play: Play;
    /** Repaso de las respuestas. */
    children?: ReactNode;
}

/** Pantalla final: puntaje, puesto, racha, respuestas y qué queda por jugar. */
export default function GameResult({ play, children }: GameResultProps) {
    const { today } = useGamesToday();
    const session = useSession();
    const [shared, setShared] = useState<string | null>(null);
    const mine = today?.games.find((game) => game.game === play.game);
    const pending = today?.games.find((game) => game.available && game.status !== "FINISHED");

    const share = async () => {
        try {
            await navigator.clipboard.writeText(shareResult(play, window.location.origin));
            setShared("Resultado copiado");
        } catch {
            setShared("No se pudo copiar");
        }
    };

    return (
        <div>
            <section aria-label="Resultado" className="rounded-lg border border-border-default bg-bg-secondary p-6">
                <div className="flex flex-wrap items-end justify-between gap-6">
                    <div>
                        <p className="text-body-sm text-text-secondary">Tu puntaje de hoy</p>
                        <p className="text-display-md tabular-nums text-text-primary">{formatPoints(play.score)}</p>
                        <p className="text-body-sm text-text-tertiary">de {MAX_SCORE.toLocaleString("es-AR")}</p>
                    </div>
                    {today && (
                        <dl className="flex flex-wrap gap-x-8 gap-y-3 text-body-sm">
                            {mine?.position && (
                                <div><dt className="text-text-tertiary">Puesto</dt><dd className="text-body-md text-text-primary">#{mine.position}</dd></div>
                            )}
                            <div><dt className="text-text-tertiary">Racha</dt><dd className="text-body-md text-text-primary">{today.streak} {today.streak === 1 ? "día" : "días"}</dd></div>
                            <div><dt className="text-text-tertiary">Próximo reto</dt><dd className="text-body-md"><Countdown until={today.nextReset} /></dd></div>
                        </dl>
                    )}
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                    <Button onClick={share} leftIcon={<FiShare2 aria-hidden="true" />}>Copiar resultado</Button>
                    {pending && (
                        <Link href={`/juegos/${pending.game}`} className="inline-flex h-10 items-center rounded-md border border-border-default bg-bg-tertiary px-4 text-body-sm font-medium text-text-primary hover:bg-bg-quaternary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/50">
                            Seguir con {GAMES[pending.game].name}
                        </Link>
                    )}
                    <span role="status" className="text-body-sm text-text-secondary">{shared}</span>
                </div>
                {session === "anonymous" && (
                    <p className="mt-4 text-body-sm text-text-secondary">
                        <Link href="/iniciar-sesion" className="font-medium text-accent-ink underline underline-offset-4">Iniciá sesión</Link>{" "}
                        hoy para sumar este puntaje al ranking.
                    </p>
                )}
            </section>
            {children && <section aria-label="Respuestas" className="mt-10">{children}</section>}
            <div className="mt-10 max-w-2xl"><RankingPanel initialGame={play.game} /></div>
        </div>
    );
}
