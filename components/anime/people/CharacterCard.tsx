import type { AnimeCharacter } from "@/types/anime/AnimeExtras";
import PersonImage from "@/components/anime/people/PersonImage";

interface Props {
    character: AnimeCharacter;
    showRole?: boolean;
}

const ROLE_LABELS: Record<AnimeCharacter["role"], string> = {
    MAIN: "Principal",
    SUPPORTING: "Secundario",
    BACKGROUND: "De fondo",
};

const IMAGE_SIZE = "h-16 w-12 sm:h-20 sm:w-14";

export default function CharacterCard({ character, showRole = false }: Props) {
    const { voiceActor } = character;

    return (
        <div className="flex flex-col gap-2 overflow-hidden rounded-lg border border-border-default bg-bg-secondary p-2 sm:flex-row sm:items-stretch sm:justify-between sm:gap-3">
            <div className="flex min-w-0 items-center gap-3">
                <PersonImage src={character.image} alt={character.name} className={IMAGE_SIZE} />
                <div className="min-w-0">
                    <p title={character.name} className="line-clamp-2 text-sm font-semibold text-text-primary">{character.name}</p>
                    {showRole && <p className="text-xs text-text-secondary">{ROLE_LABELS[character.role]}</p>}
                </div>
            </div>
            {voiceActor && (
                <div className="flex min-w-0 items-center gap-3 sm:flex-row-reverse sm:text-right">
                    <PersonImage src={voiceActor.image} alt={voiceActor.name} className={IMAGE_SIZE} />
                    <p title={voiceActor.name} className="min-w-0 line-clamp-2 text-sm text-text-secondary">{voiceActor.name}</p>
                </div>
            )}
        </div>
    );
}
