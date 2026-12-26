import { clsx } from "clsx";
import { FiCheck, FiX } from "react-icons/fi";
import GameImage from "@/components/games/GameImage";
import type { CharactersSolution, CharactersView, RoundSummary } from "@/types/games/Game";
import { formatPoints } from "@/utils/games/games";

function Line({ text, correct, small }: { text: string; correct: boolean; small?: boolean }) {
    const Icon = correct ? FiCheck : FiX;
    return (
        <p className={clsx("flex items-start gap-1.5", small ? "text-body-sm text-text-secondary" : "text-body-md font-medium text-text-primary")}>
            <Icon className={clsx("mt-1 size-4 shrink-0", correct ? "text-status-success" : "text-status-error")} aria-label={correct ? "Correcto:" : "Incorrecto:"} />
            <span className="min-w-0 break-words">{text}</span>
        </p>
    );
}

/** Quién era cada uno y qué se acertó. */
export default function CharactersReveal({ round }: { round: RoundSummary<CharactersView, CharactersSolution> }) {
    return (
        <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {round.solution.characters.map((character, index) => (
                <li key={round.view.portraits[index]}>
                    <GameImage token={round.view.portraits[index]} alt={character.name} className="aspect-[2/3] w-full rounded-lg bg-bg-tertiary" />
                    <div className="mt-2 space-y-1">
                        <Line text={character.name} correct={character.nameCorrect} />
                        <Line text={character.anime.title} correct={character.animeCorrect} small />
                        <p className="text-body-sm tabular-nums text-text-tertiary">{formatPoints(character.points)}</p>
                    </div>
                </li>
            ))}
        </ul>
    );
}
