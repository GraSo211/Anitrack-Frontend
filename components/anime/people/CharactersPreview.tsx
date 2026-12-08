import { FiArrowRight } from "react-icons/fi";
import Link from "next/link";
import type { AnimeCharacter, PageResult } from "@/types/anime/AnimeExtras";
import CharacterCard from "@/components/anime/people/CharacterCard";

interface Props {
    animeId: number;
    characters?: PageResult<AnimeCharacter> | null;
}

export default function CharactersPreview({ animeId, characters }: Props) {
    if (!characters || characters.items.length === 0) return null;

    return (
        <section>
            <div className="mb-3 flex items-baseline justify-between">
                <h2 className="text-heading-md text-text-primary">Personajes</h2>
                {characters.hasNextPage && (
                    <Link href={`/anime/a-${animeId}/personajes`} className="inline-flex items-center gap-2 text-body-sm text-text-secondary hover:text-text-primary transition-colors duration-fast">
                        Ver todos
                        <FiArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                )}
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {characters.items.map((c) => (
                    <CharacterCard key={c.id} character={c} />
                ))}
            </div>
        </section>
    );
}
