export const CATALOG_PAGE_SIZE = 25;

export interface AnimeFilters {
    genre: string[];
    tag: string[];
    season: string;
    year: string;
    status: string;
}

export const EMPTY_FILTERS: AnimeFilters = { genre: [], tag: [], season: "", year: "", status: "" };

type RawParams = Record<string, string | string[] | undefined>;

const list = (value: string | string[] | undefined) =>
    [...new Set((Array.isArray(value) ? value : value ? [value] : []).map((v) => v.trim()).filter(Boolean))];

const single = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)?.trim() ?? "";

/** Reads catalog filters from the URL search params (?genre=Action&genre=Drama&year=2024...). */
export function parseAnimeFilters(params: RawParams): AnimeFilters {
    const year = single(params.year);
    return {
        genre: list(params.genre),
        tag: list(params.tag),
        season: single(params.season).toUpperCase(),
        year: /^\d{4}$/.test(year) ? year : "",
        status: single(params.status).toUpperCase(),
    };
}

/** Inverse of parseAnimeFilters: query string without the leading "?" (empty when no filters). */
export function animeFiltersToQuery(filters: AnimeFilters): string {
    const params = new URLSearchParams();
    filters.genre.forEach((g) => params.append("genre", g));
    filters.tag.forEach((t) => params.append("tag", t));
    if (filters.season) params.set("season", filters.season);
    if (filters.year) params.set("year", filters.year);
    if (filters.status) params.set("status", filters.status);
    return params.toString();
}
