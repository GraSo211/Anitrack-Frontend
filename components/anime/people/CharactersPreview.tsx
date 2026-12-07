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
            <div className="mb-4 flex items-baseline justify-between">
                <h2 className="text-xl font-bold text-text-primary">Personajes</h2>
                {characters.hasNextPage && (
                    <Link href={`/anime/a-${animeId}/personajes`} className="text-sm text-text-secondary hover:text-text-primary">
                        Ver todos →
                    </Link>
                )}
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {characters.items.map((c) => (
                    <CharacterCard key={c.id} character={c} />
                ))}
            </div>
        </section>
    );
}
