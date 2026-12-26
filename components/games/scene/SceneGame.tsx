"use client";

import AnimeAnswer from "@/components/games/AnimeAnswer";
import GameShell from "@/components/games/GameShell";
import LevelClues from "@/components/games/LevelClues";
import LevelControls from "@/components/games/LevelControls";
import RoundFooter from "@/components/games/RoundFooter";
import SceneFrames from "@/components/games/scene/SceneFrames";
import { useGame } from "@/components/games/useGame";
import type { AnimeSolution, SceneView } from "@/types/games/Game";

const RULES = (
    <>
        <p>Cinco rondas, de fácil a difícil. Mirá la captura y elegí el anime; vale cualquier temporada de la misma serie.</p>
        <p>Cada ronda vale 2.000 puntos. Fallar o pedir una pista muestra algo más, pero baja el valor: 1.500, 1.000 y 500.</p>
    </>
);

export default function SceneGame() {
    const game = useGame<SceneView, AnimeSolution>("escena");
    const { play, reveal } = game;
    const view = play?.round;

    return (
        <GameShell
            slug="escena"
            game={game}
            rules={RULES}
            review={
                <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {play?.summary.map((round) => (
                        <li key={round.position}>
                            <SceneFrames frames={round.view.frames} />
                            <div className="mt-3"><AnimeAnswer anime={round.solution.anime} points={round.points} /></div>
                        </li>
                    ))}
                </ol>
            }
        >
            {reveal ? (
                <div className="max-w-3xl">
                    <SceneFrames frames={reveal.view.frames} />
                    <div className="mt-5"><AnimeAnswer anime={reveal.solution.anime} /></div>
                    <RoundFooter round={reveal} last={game.status === "finished"} onNext={game.next} />
                </div>
            ) : (
                view && (
                    <div className="grid items-start gap-8 lg:grid-cols-[2fr_1fr]">
                        <div>
                            <SceneFrames key={view.frames.join()} frames={view.frames} />
                            <LevelClues view={view} extra={[["Géneros", view.genres.join(", ") || null]]} />
                        </div>
                        <LevelControls key={play.currentRound} view={view} submitting={game.submitting} onSubmit={game.submit} />
                    </div>
                )
            )}
        </GameShell>
    );
}
