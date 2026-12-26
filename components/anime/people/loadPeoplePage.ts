import { cache } from "react";
import { notFound, permanentRedirect } from "next/navigation";
import { getAnimeByAnyId } from "@/actions/anime/getAnimeByAnyId";
import type { Anime } from "@/types/anime/Anime";
import type { PageResult } from "@/types/anime/AnimeExtras";
import { canonicalAnimePath } from "@/utils/animeCanonical";
import { parsePageParam } from "@/utils/pageParam";
import { peopleView } from "@/utils/peopleView";
import { peopleMetadata, peoplePagePath } from "@/utils/peopleMetadata";
import type { Metadata } from "next";

export interface PeopleRouteProps {
    params: Promise<{ id: string; pagina?: string }>;
}

const getAnime = cache(getAnimeByAnyId);

function pageFromSegment(raw: string | undefined): number | null {
    if (raw === undefined) return 1;
    const n = parsePageParam(raw);
    return String(n) === raw ? n : null;
}

const animeTitleOf = (anime: Anime) => anime.title?.romaji || anime.title?.english || "Anime";

export async function peopleGenerateMetadata(
    { params }: PeopleRouteProps,
    segment: string,
    label: string,
    fetchPage: (animeId: number, page: number) => Promise<PageResult<{ name: string }> | null>,
): Promise<Metadata> {
    const { id, pagina: rawPagina } = await params;
    const pagina = pageFromSegment(rawPagina);
    if (pagina === null) {
        notFound();
    }
    const anime = await getAnime(id);

    if (!anime) {
        notFound();
    }

    // Same request the page makes, so Next answers it once.
    const result = await fetchPage(anime.id, pagina);
    const noindex = pagina > 1 && peopleView(result) !== "list";
    const names = result?.items.map((person) => person.name) ?? [];

    return peopleMetadata(label, animeTitleOf(anime), `${canonicalAnimePath(anime, id)}/${segment}`, pagina, noindex, names);
}

export async function loadPeoplePage<T>(
    { params }: PeopleRouteProps,
    segment: string,
    fetchPage: (animeId: number, page: number) => Promise<PageResult<T> | null>,
) {
    const { id, pagina: rawPagina } = await params;
    const pagina = pageFromSegment(rawPagina);
    if (pagina === null) {
        notFound();
    }
    const anime = await getAnime(id);

    if (!anime) {
        notFound();
    }

    const animePath = canonicalAnimePath(anime, id);
    const basePath = `${animePath}/${segment}`;
    if (animePath !== `/anime/${id}` || rawPagina === "1") {
        permanentRedirect(peoplePagePath(basePath, pagina));
    }

    const result = await fetchPage(anime.id, pagina);
    if (!result || peopleView(result) === "notFound") {
        notFound();
    }

    return { title: animeTitleOf(anime), pagina, result, basePath, animePath };
}
