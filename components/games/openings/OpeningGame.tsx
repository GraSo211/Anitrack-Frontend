"use client";

import AnimeAnswer from "@/components/games/AnimeAnswer";
import GameShell from "@/components/games/GameShell";
import LevelClues from "@/components/games/LevelClues";
import LevelControls from "@/components/games/LevelControls";
import RoundFooter from "@/components/games/RoundFooter";
import OpeningPlayer from "@/components/games/openings/OpeningPlayer";
import { useGame } from "@/components/games/useGame";
import type { OpeningSolution, OpeningView } from "@/types/games/Game";
import { OPENING_POINTS } from "@/utils/games/games";

const RULES = (
    <>
        <p>Cinco openings, de fácil a difícil. Escuchá la canción las veces que quieras y elegí el anime; vale cualquier temporada de la misma serie.</p>
        <p>Cada ronda vale 2.000 puntos solo con el audio. Al fallar o pedir una pista aparece el año y vale 1.000; con la última se ven el artista y el título en guiones, y vale 500.</p>
    </>
);

function Answer({ solution, points }: { solution: OpeningSolution; points?: number }) {
    return (
        <div className="space-y-3">
            <OpeningPlayer clip={solution.clip} video={solution.video} />
            <AnimeAnswer anime={solution.anime} points={points} />
            <p className="text-body-sm text-text-secondary">{solution.song}{solution.artist && ` · ${solution.artist}`}</p>
        </div>
    );
}

export default function OpeningGame() {
    const game = useGame<OpeningView, OpeningSolution>("openings");
    const { play, reveal } = game;
    const view = play?.round;

    return (
        <>
            <GameShell
                slug="openings"
                game={game}
                rules={RULES}
                review={
                    <ol className="grid gap-8 lg:grid-cols-2">
                        {play?.summary.map((round) => (
                            <li key={round.position}><Answer solution={round.solution} points={round.points} /></li>
                        ))}
                    </ol>
                }
            >
                {reveal ? (
                    <div className="max-w-2xl">
                        <Answer solution={reveal.solution} />
                        <RoundFooter round={reveal} last={game.status === "finished"} onNext={game.next} />
                    </div>
                ) : (
                    view && (
                        <div className="grid items-start gap-8 lg:grid-cols-[3fr_2fr]">
                            <div>
                                <OpeningPlayer clip={view.clip} video={view.video} blurred={view.blurred} />
                                <LevelClues view={view} extra={[["Artista", view.artist]]} />
                            </div>
                            <LevelControls key={play.currentRound} view={view} levelPoints={OPENING_POINTS} submitting={game.submitting} onSubmit={game.submit} />
                        </div>
                    )
                )}
            </GameShell>
            <p className="container pb-8 text-caption text-text-tertiary">
                Audio y video de <a href="https://animethemes.moe" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">AnimeThemes</a>
            </p>
        </>
    );
}
