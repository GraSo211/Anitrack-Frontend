"use client";

import { useState } from "react";
import Button from "@/components/general-components/Button";
import AnimePicker from "@/components/games/AnimePicker";
import type { AnimeOption, LevelView, Submission } from "@/types/games/Game";
import { LEVEL_POINTS, formatPoints } from "@/utils/games/games";

interface LevelControlsProps {
    view: LevelView;
    /** Lo que vale la ronda en cada nivel. */
    levelPoints?: number[];
    submitting: boolean;
    onSubmit: (submission: Submission) => Promise<boolean>;
}

/** Respuesta y pistas de las rondas que van perdiendo valor (Escena y Openings). */
export default function LevelControls({ view, levelPoints = LEVEL_POINTS, submitting, onSubmit }: LevelControlsProps) {
    const [anime, setAnime] = useState<AnimeOption | null>(null);
    const [attempt, setAttempt] = useState(0);
    const nextValue = levelPoints[view.level + 1];

    const guess = async (event: React.FormEvent) => {
        event.preventDefault();
        if (anime && (await onSubmit({ animeId: anime.id }))) {
            setAnime(null);
            setAttempt((n) => n + 1);
        }
    };

    return (
        <div>
            <p role="status" className="text-body-sm text-text-secondary">
                Esta ronda vale <span className="font-medium text-text-primary">{formatPoints(view.pointsAvailable)}</span>
                {!nextValue && ". Última oportunidad"}
            </p>
            <form onSubmit={guess} className="mt-3 space-y-3">
                <AnimePicker key={attempt} label="¿Qué anime es?" value={anime} onChange={setAnime} disabled={submitting} />
                <Button type="submit" size="lg" fullWidth disabled={!anime || submitting}>Responder</Button>
            </form>
            {nextValue && (
                <Button variant="secondary" fullWidth className="mt-3" disabled={submitting} onClick={() => onSubmit({ clue: true })}>
                    {`Pedir pista · pasa a valer ${nextValue.toLocaleString("es-AR")}`}
                </Button>
            )}
            {view.guesses.length > 0 && (
                <div className="mt-5 text-body-sm">
                    <h2 className="text-text-tertiary">Ya probaste</h2>
                    <ul className="mt-1 space-y-1 text-text-secondary">
                        {view.guesses.map((guessed) => <li key={guessed.id} className="line-through">{guessed.title}</li>)}
                    </ul>
                </div>
            )}
        </div>
    );
}
