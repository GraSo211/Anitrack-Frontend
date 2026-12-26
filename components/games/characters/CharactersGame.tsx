"use client";

import { useState } from "react";
import Button from "@/components/general-components/Button";
import AnimePicker from "@/components/games/AnimePicker";
import CharactersReveal from "@/components/games/characters/CharactersReveal";
import GameImage from "@/components/games/GameImage";
import GameShell from "@/components/games/GameShell";
import RoundFooter from "@/components/games/RoundFooter";
import SuggestInput from "@/components/games/SuggestInput";
import { useGame } from "@/components/games/useGame";
import type { AnimeOption, CharactersSolution, CharactersView, Submission } from "@/types/games/Game";

const RULES = (
    <>
        <p>En cada ronda ves cuatro personajes de animes distintos. Escribí el nombre (te sugerimos algunos) y elegí el anime de los que reconozcas, y respondé todo junto.</p>
        <p>Cada nombre suma 400 puntos y cada anime 225. Alcanza con el nombre o el apellido, y se perdona algún error de tipeo.</p>
    </>
);

interface RoundFormProps {
    portraits: string[];
    submitting: boolean;
    onSubmit: (submission: Submission) => void;
}

function RoundForm({ portraits, submitting, onSubmit }: RoundFormProps) {
    const [answers, setAnswers] = useState<{ name: string; anime: AnimeOption | null }[]>(() => portraits.map(() => ({ name: "", anime: null })));
    const update = (index: number, change: Partial<{ name: string; anime: AnimeOption | null }>) =>
        setAnswers((current) => current.map((answer, i) => (i === index ? { ...answer, ...change } : answer)));

    return (
        <form
            // Enter salta de campo en campo por costumbre: no debe gastar el único envío
            onKeyDown={(event) => event.key === "Enter" && event.target instanceof HTMLInputElement && event.preventDefault()}
            onSubmit={(event) => {
                event.preventDefault();
                onSubmit({ characters: answers.map(({ name, anime }) => ({ name: name.trim(), animeId: anime?.id ?? null })) });
            }}
        >
            <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {portraits.map((portrait, index) => (
                    <li key={portrait}>
                        <GameImage token={portrait} alt={`Personaje ${index + 1}`} className="aspect-[2/3] w-full rounded-lg bg-bg-tertiary" />
                        <div className="mb-2 mt-3">
                            <SuggestInput<string>
                                label="Nombre"
                                text={answers[index].name}
                                onTextChange={(name) => update(index, { name })}
                                onChoose={(name) => update(index, { name })}
                                source="/api/games/characters"
                                optionKey={(name) => name}
                                renderOption={(name) => <span className="block text-body-sm text-text-primary">{name}</span>}
                                disabled={submitting}
                            />
                        </div>
                        <AnimePicker label="Anime" placeholder="" value={answers[index].anime} onChange={(anime) => update(index, { anime })} disabled={submitting} />
                    </li>
                ))}
            </ul>
            <div className="mt-6 flex justify-end">
                <Button type="submit" size="lg" isLoading={submitting} className="w-full sm:w-auto">Responder</Button>
            </div>
        </form>
    );
}

export default function CharactersGame() {
    const game = useGame<CharactersView, CharactersSolution>("personajes");
    const { play, reveal } = game;

    return (
        <GameShell
            slug="personajes"
            game={game}
            rules={RULES}
            review={
                <div className="space-y-10">
                    {play?.summary.map((round) => (
                        <div key={round.position}>
                            <h2 className="mb-3 text-heading-md text-text-primary">Ronda {round.position + 1}</h2>
                            <CharactersReveal round={round} />
                        </div>
                    ))}
                </div>
            }
        >
            {reveal ? (
                <>
                    <CharactersReveal round={reveal} />
                    <RoundFooter round={reveal} last={game.status === "finished"} onNext={game.next} />
                </>
            ) : (
                play?.round && (
                    <RoundForm key={play.currentRound} portraits={play.round.portraits} submitting={game.submitting} onSubmit={game.submit} />
                )
            )}
        </GameShell>
    );
}
