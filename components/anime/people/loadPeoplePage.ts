import { cache } from "react";
import { notFound, permanentRedirect } from "next/navigation";
import { getAnimeByAnyId } from "@/actions/anime/getAnimeByAnyId";
import type { Anime } from "@/types/anime/Anime";
import type { PageResult } from "@/types/anime/AnimeExtras";
import { canonicalAnimePath } from "@/utils/animeCanonical";
import { parsePageParam } from "@/utils/pageParam";
import { peopleMetadata, peoplePagePath } from "@/utils/peopleMetadata";
import type { Metadata } from "next";

export interface PeopleRouteProps {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ pagina?: string | string[] }>;
}

const getAnime = cache(getAnimeByAnyId);

const animeTitleOf = (anime: Anime) => anime.title?.romaji || anime.title?.english || "Anime";

export async function peopleGenerateMetadata(
    { params, searchParams }: PeopleRouteProps,
    segment: string,
    label: string,
): Promise<Metadata> {
    const { id } = await params;
    const pagina = parsePageParam((await searchParams).pagina);
    const anime = await getAnime(id);

    if (!anime) {
        notFound();
    }

    return peopleMetadata(label, animeTitleOf(anime), `${canonicalAnimePath(anime, id)}/${segment}`, pagina);
}

export async function loadPeoplePage<T>(
    { params, searchParams }: PeopleRouteProps,
    segment: string,
    fetchPage: (animeId: number, page: number) => Promise<PageResult<T> | null>,
) {
    const { id } = await params;
    const pagina = parsePageParam((await searchParams).pagina);
    const anime = await getAnime(id);

    if (!anime) {
        notFound();
    }

    const animePath = canonicalAnimePath(anime, id);
    const basePath = `${animePath}/${segment}`;
    if (animePath !== `/anime/${id}`) {
        permanentRedirect(peoplePagePath(basePath, pagina));
    }

    const result = await fetchPage(anime.id, pagina);
    if (!result || (result.items.length === 0 && pagina > 1)) {
        notFound();
    }

    return { title: animeTitleOf(anime), pagina, result, basePath, animePath };
}
