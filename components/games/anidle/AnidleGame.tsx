"use client";

import { useState } from "react";
import Link from "next/link";
import Button from "@/components/general-components/Button";
import AnidleBoard from "@/components/games/anidle/AnidleBoard";
import AnimePicker from "@/components/games/AnimePicker";
import GameShell from "@/components/games/GameShell";
import { useGame } from "@/components/games/useGame";
import type { AnidleView, AnimeOption, AnimeSolution } from "@/types/games/Game";
import { formatPoints } from "@/utils/games/games";

const RULES = (
    <>
        <p>Elegí un anime y mirá en qué se parece al secreto. Las flechas dicen si el año, los episodios o el puntaje que buscás son más altos o más bajos.</p>
        <p>Tenés 10 intentos. Acertar al primero da 10.000 puntos y cada fallo resta 1.000. Después de 5 fallos aparecen tres etiquetas.</p>
    </>
);

export default function AnidleGame() {
    const game = useGame<AnidleView, AnimeSolution>("anidle");
    const [anime, setAnime] = useState<AnimeOption | null>(null);
    const [attempt, setAttempt] = useState(0);
    const view = game.play?.round;
    const closed = game.play?.summary[0];

    const guess = async (event: React.FormEvent) => {
        event.preventDefault();
        if (anime && (await game.submit({ animeId: anime.id }))) {
            setAnime(null);
            // campo nuevo y vacío para el próximo intento
            setAttempt((n) => n + 1);
            // en Anidle hay una sola ronda: el resultado se muestra directamente
            game.next();
        }
    };

    return (
        <GameShell
            slug="anidle"
            game={{ ...game, reveal: null }}
            rules={RULES}
            review={closed && (
                <>
                    <p className="mb-4 text-body-md text-text-secondary">
                        El anime era{" "}
                        <Link href={`/anime/a-${closed.solution.anime.id}`} className="font-medium text-text-primary underline underline-offset-4">
                            {closed.solution.anime.title}
                        </Link>
                    </p>
                    <AnidleBoard view={closed.view} />
                </>
            )}
        >
            {view && (
                <div className="space-y-6">
                    <form onSubmit={guess} className="flex max-w-2xl flex-col gap-3 sm:flex-row sm:items-start">
                        <AnimePicker key={attempt} label="Tu intento" hideLabel value={anime} onChange={setAnime} disabled={game.submitting} />
                        <Button type="submit" size="lg" disabled={!anime} isLoading={game.submitting}>Probar</Button>
                    </form>
                    <p role="status" className="text-body-sm text-text-secondary">
                        {view.attemptsLeft === 1 ? "Último intento" : `Quedan ${view.attemptsLeft} intentos`} · vale {formatPoints(view.pointsAvailable)}
                    </p>
                    {view.tags.length > 0 && (
                        <p className="text-body-sm text-text-secondary">Etiquetas: <span className="text-text-primary">{view.tags.join(", ")}</span></p>
                    )}
                    <AnidleBoard view={view} />
                </div>
            )}
        </GameShell>
    );
}
