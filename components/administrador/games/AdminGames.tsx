"use client";

import { useEffect, useState } from "react";
import { clsx } from "clsx";
import { getStock } from "@/actions/admin/games/getStock";
import ChallengePreview from "@/components/administrador/games/ChallengePreview";
import MaterialReview from "@/components/administrador/games/MaterialReview";
import type { GameStock } from "@/types/admin/AdminGame";
import type { GameSlug } from "@/types/games/Game";
import { GAMES } from "@/utils/games/games";

const LOW_STOCK_DAYS = 7;

export default function AdminGames() {
    const [stock, setStock] = useState<GameStock[] | null | undefined>(undefined);
    const [game, setGame] = useState<GameSlug>("escena");

    useEffect(() => {
        let active = true;
        getStock().then((data) => active && setStock(data));
        return () => {
            active = false;
        };
    }, []);

    return (
        <div className="flex w-full flex-1 flex-col p-4">
            <span className="text-xs text-text-secondary">Juegos</span>
            <h2 className="font-bold text-text-primary">Material de los juegos</h2>
            <p className="text-sm text-text-secondary">Si un día falta material aprobado, se elige solo entre lo pendiente que sea seguro.</p>

            {stock === null && <p className="mt-6 text-sm text-text-secondary">No pudimos cargar el material disponible</p>}
            {stock && (
                <div role="group" aria-label="Juego" className="mt-6 grid max-w-4xl grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {stock.map((item) => (
                        <button
                            key={item.game}
                            type="button"
                            aria-pressed={item.game === game}
                            onClick={() => setGame(item.game)}
                            className={clsx(
                                "rounded-lg border px-4 py-3 text-left transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/50",
                                item.game === game ? "border-accent-primary bg-bg-tertiary" : "border-border-default hover:bg-bg-tertiary"
                            )}
                        >
                            <span className="block text-sm font-medium text-text-primary">{GAMES[item.game].name}</span>
                            <span className="block text-sm text-text-secondary">Alcanza para {item.daysLeft} {item.daysLeft === 1 ? "día" : "días"}</span>
                            {item.daysLeft < LOW_STOCK_DAYS && <span className="block text-xs text-status-warning">Falta material</span>}
                        </button>
                    ))}
                </div>
            )}

            <section aria-label="Revisión" className="mt-8 max-w-4xl">
                <h3 className="mb-3 font-semibold text-text-primary">Revisar {GAMES[game].name}</h3>
                <MaterialReview key={game} game={game} />
            </section>
            <div className="mt-10 max-w-4xl"><ChallengePreview /></div>
        </div>
    );
}
