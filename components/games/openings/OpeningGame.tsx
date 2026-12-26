"use client";

import AnimeAnswer from "@/components/games/AnimeAnswer";
import GameShell from "@/components/games/GameShell";
import LevelClues from "@/components/games/LevelClues";
import LevelControls from "@/components/games/LevelControls";
import RoundFooter from "@/components/games/RoundFooter";
import ClipPlayer from "@/components/games/openings/ClipPlayer";
import { useGame } from "@/components/games/useGame";
import type { OpeningSolution, OpeningView } from "@/types/games/Game";

const FULL_CLIP_SECONDS = 30;

const RULES = (
    <>
        <p>Cinco openings, de fácil a difícil. Escuchá el fragmento las veces que quieras y elegí el anime; vale cualquier temporada de la misma serie.</p>
        <p>Cada ronda vale 2.000 puntos con 3 segundos. Fallar o pedir una pista alarga el fragmento a 8, 15 y 30 segundos, pero baja el valor: 1.500, 1.000 y 500.</p>
    </>
);

function Answer({ solution, points }: { solution: OpeningSolution; points?: number }) {
    return (
        <div className="space-y-3">
            <ClipPlayer key={solution.clip} token={solution.clip} seconds={FULL_CLIP_SECONDS} />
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
                                <ClipPlayer key={view.clip} token={view.clip} seconds={view.seconds} />
                                <LevelClues view={view} extra={[["Artista", view.artist]]} />
                            </div>
                            <LevelControls key={play.currentRound} view={view} submitting={game.submitting} onSubmit={game.submit} />
                        </div>
                    )
                )}
            </GameShell>
            <p className="container pb-8 text-caption text-text-tertiary">
                Audio de <a href="https://animethemes.moe" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">AnimeThemes</a>
            </p>
        </>
    );
}
