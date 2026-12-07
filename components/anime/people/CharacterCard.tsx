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

export default function CharacterCard({ character, showRole = false }: Props) {
    const { voiceActor } = character;

    return (
        <div className="flex items-stretch justify-between gap-3 overflow-hidden rounded-lg border border-border-default bg-bg-secondary p-2">
            <div className="flex min-w-0 items-center gap-3">
                <PersonImage src={character.image} alt={character.name} className="h-20 w-14" />
                <div className="min-w-0">
                    <p title={character.name} className="line-clamp-2 break-words text-sm font-semibold text-text-primary">{character.name}</p>
                    {showRole && <p className="text-xs text-text-secondary">{ROLE_LABELS[character.role]}</p>}
                </div>
            </div>
            {voiceActor && (
                <div className="flex min-w-0 flex-row-reverse items-center gap-3 text-right">
                    <PersonImage src={voiceActor.image} alt={voiceActor.name} className="h-20 w-14" />
                    <p title={voiceActor.name} className="min-w-0 line-clamp-2 break-words text-sm text-text-secondary">{voiceActor.name}</p>
                </div>
            )}
        </div>
    );
}
