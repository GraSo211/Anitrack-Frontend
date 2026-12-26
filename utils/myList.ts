import type { EnrichedAnimeItem } from "@/actions/anime-list/getAnimeListEnriched";

export type ListSort = "updated" | "title" | "score" | "progress";

export const normalize = (text: string) =>
    text.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export function matchesTitle(item: EnrichedAnimeItem, query: string): boolean {
    const wanted = normalize(query);
    return [item.title, item.titleEnglish].some((title) => normalize(title ?? "").includes(wanted));
}

/** Higher goes first; items without the value go last. */
const RANK: Record<Exclude<ListSort, "title">, (item: EnrichedAnimeItem) => number> = {
    updated: (item) => (item.updatedAt ? Date.parse(item.updatedAt) || -1 : -1),
    score: (item) => item.score || -1,
    progress: (item) => (item.episodes ? (item.episodesWatched ?? 0) / item.episodes : -1),
};

export function sortList(items: EnrichedAnimeItem[], sort: ListSort): EnrichedAnimeItem[] {
    const byTitle = (a: EnrichedAnimeItem, b: EnrichedAnimeItem) => a.title.localeCompare(b.title, "es");
    if (sort === "title") return [...items].sort(byTitle);
    const rank = RANK[sort];
    return [...items].sort((a, b) => rank(b) - rank(a) || byTitle(a, b));
}
