"use client";

import Link from "next/link";
import { clsx } from "clsx";
import { FiArrowRight, FiCheck } from "react-icons/fi";
import Button from "@/components/general-components/Button";
import { useSession } from "@/components/general-components/useSession";
import Countdown from "@/components/games/Countdown";
import RankingPanel from "@/components/games/RankingPanel";
import { useGamesToday } from "@/components/games/useGamesToday";
import type { TodayGame } from "@/types/games/Game";
import { GAMES, formatPoints } from "@/utils/games/games";

function GameRow({ game }: { game: TodayGame }) {
    const { name, tagline } = GAMES[game.game];
    const finished = game.status === "FINISHED";
    const info = (
        <span className="min-w-0 flex-1">
            <span className="block text-heading-sm text-text-primary">{name}</span>
            <span className="block text-body-sm text-text-secondary">{tagline}</span>
        </span>
    );

    if (!game.available) {
        return (
            <div className="flex items-center gap-4 px-5 py-4 opacity-60">
                {info}
                <span className="shrink-0 text-body-sm text-text-secondary">No disponible hoy</span>
            </div>
        );
    }
    return (
        <Link
            href={`/juegos/${game.game}`}
            className={clsx(
                "group flex items-center gap-4 px-5 py-4 transition-colors duration-fast hover:bg-bg-tertiary",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent-primary"
            )}
        >
            {info}
            {finished ? (
                <span className="flex shrink-0 items-center gap-3">
                    <span className="text-right">
                        <span className="block font-mono text-body-md tabular-nums text-text-primary">{formatPoints(game.score ?? 0)}</span>
                        {game.position && <span className="block text-caption text-text-secondary">#{game.position} hoy</span>}
                    </span>
                    <FiCheck className="size-5 text-status-success" aria-label="Terminado" />
                </span>
            ) : (
                <span className="flex shrink-0 items-center gap-2 text-body-sm font-medium text-accent-ink">
                    {game.status === "IN_PROGRESS" ? "Continuar" : "Jugar"}
                    <FiArrowRight className="size-4 transition-transform duration-fast group-hover:translate-x-0.5 motion-reduce:transform-none" aria-hidden="true" />
                </span>
            )}
        </Link>
    );
}

export default function GamesHub() {
    const { today, failed, retry, version } = useGamesToday();
    const session = useSession();

    return (
        <div className="container py-12">
            <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
                <div>
                    <h1 className="text-display-md text-text-primary">Juegos de hoy</h1>
                    <p className="mt-1 text-body-md text-text-secondary">Un reto por juego cada día, el mismo para todos.</p>
                </div>
                {today && (
                    <dl className="flex gap-6 text-body-sm">
                        <div>
                            <dt className="text-text-tertiary">Nuevos en</dt>
                            <dd className="text-body-md"><Countdown until={today.nextReset} /></dd>
                        </div>
                        <div>
                            <dt className="text-text-tertiary">Tu racha</dt>
                            <dd className="text-body-md text-text-primary">{today.streak} {today.streak === 1 ? "día" : "días"}</dd>
                        </div>
                    </dl>
                )}
            </header>

            <div className="mt-8 grid items-start gap-10 lg:grid-cols-[3fr_2fr]">
                <div>
                    <div className="min-h-72 divide-y divide-border-subtle overflow-hidden rounded-lg border border-border-default bg-bg-secondary">
                        {failed ? (
                            <div role="alert" className="flex flex-col items-center gap-4 px-5 py-16 text-center">
                                <p className="text-body-md text-text-primary">No pudimos cargar los juegos</p>
                                <Button variant="secondary" onClick={retry}>Reintentar</Button>
                            </div>
                        ) : today ? (
                            today.games.map((game) => <GameRow key={game.game} game={game} />)
                        ) : (
                            <p role="status" className="px-5 py-24 text-center text-body-sm text-text-tertiary">Cargando juegos…</p>
                        )}
                    </div>
                    <p className="mt-4 text-body-sm text-text-secondary">
                        {session === "anonymous" && (
                            <>
                                <Link href="/iniciar-sesion" className="font-medium text-accent-ink underline underline-offset-4">
                                    Iniciá sesión para entrar al ranking
                                </Link>
                                . Lo que juegues hoy pasa a tu cuenta.{" "}
                            </>
                        )}
                        El ranking muestra tu nombre y foto de MyAnimeList.
                    </p>
                </div>
                <RankingPanel key={version} />
            </div>
        </div>
    );
}
