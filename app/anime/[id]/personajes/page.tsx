import type { Metadata } from "next";
import { cache } from "react";
import { notFound, permanentRedirect } from "next/navigation";
import { getAnimeByAnyId } from "@/actions/anime/getAnimeByAnyId";
import { getAnimeCharacters } from "@/actions/anime/getAnimeCharacters";
import PeoplePageLayout from "@/components/anime/people/PeoplePageLayout";
import CharacterCard from "@/components/anime/people/CharacterCard";
import { canonicalAnimePath } from "@/utils/animeCanonical";
import { openGraph } from "@/utils/openGraph";
import { parsePageParam } from "@/utils/pageParam";

interface Props {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ pagina?: string | string[] }>;
}

const getAnime = cache(getAnimeByAnyId);

export function generateStaticParams() {
    return [];
}

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
    const { id } = await params;
    const anime = await getAnime(id);

    if (!anime) {
        notFound();
    }

    const animeTitle = anime.title?.romaji || anime.title?.english || "Anime";
    const title = `Personajes de ${animeTitle}`;
    const description = `Personajes y actores de voz de ${animeTitle} en Anitrack.`;
    const canonical = `${canonicalAnimePath(anime, id)}/personajes`;

    return {
        title,
        description,
        alternates: { canonical },
        openGraph: openGraph({ title, description, url: canonical }),
    };
}

export default async function page({ params, searchParams }: Props) {
    const { id } = await params;
    const pagina = parsePageParam((await searchParams).pagina);
    const anime = await getAnime(id);

    if (!anime) {
        notFound();
    }

    const animePath = canonicalAnimePath(anime, id);
    const basePath = `${animePath}/personajes`;
    if (animePath !== `/anime/${id}`) {
        permanentRedirect(pagina > 1 ? `${basePath}?pagina=${pagina}` : basePath);
    }

    const result = await getAnimeCharacters(anime.id, pagina);
    if (!result || (result.items.length === 0 && pagina > 1)) {
        notFound();
    }

    const title = anime.title?.romaji || anime.title?.english || "Anime";

    return (
        <PeoplePageLayout
            title={title}
            animePath={animePath}
            page={pagina}
            hasNextPage={result.hasNextPage}
            basePath={basePath}
        >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {result.items.map((item) => (
                    <CharacterCard key={item.id} character={item} showRole />
                ))}
            </div>
        </PeoplePageLayout>
    );
}
