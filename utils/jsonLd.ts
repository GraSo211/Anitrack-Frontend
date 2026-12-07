import type { Anime } from "@/types/anime/Anime";

type DateParts = { year?: number; month?: number; day?: number } | undefined;

/** ISO date (YYYY, YYYY-MM or YYYY-MM-DD) from AniList's partial date, or undefined. */
function isoDate(date: DateParts) {
    if (!date?.year) return undefined;
    const pad = (n: number) => String(n).padStart(2, "0");
    if (!date.month) return String(date.year);
    if (!date.day) return `${date.year}-${pad(date.month)}`;
    return `${date.year}-${pad(date.month)}-${pad(date.day)}`;
}

export function plainText(html?: string) {
    return (html ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

/** schema.org TVSeries for an anime detail page. Empty fields are omitted. */
export function animeJsonLd(anime: Anime, url: string) {
    const name = anime.title?.romaji || anime.title?.english || "Anime";
    const alternateName = [anime.title?.english, ...(anime.synonyms ?? [])].filter(
        (alt): alt is string => Boolean(alt) && alt !== name
    );

    const data: Record<string, unknown> = {
        "@context": "https://schema.org",
        "@type": "TVSeries",
        name,
        url,
        alternateName: alternateName.length ? [...new Set(alternateName)] : undefined,
        description: plainText(anime.description) || undefined,
        image: anime.coverImage?.extraLarge || anime.coverImage?.large || undefined,
        genre: anime.genres?.length ? anime.genres : undefined,
        numberOfEpisodes: anime.episodes || undefined,
        startDate: isoDate(anime.startDate),
        endDate: isoDate(anime.endDate),
        productionCompany: anime.studio ? { "@type": "Organization", name: anime.studio } : undefined,
        countryOfOrigin: anime.countryOfOrigin ? { "@type": "Country", name: anime.countryOfOrigin } : undefined,
        sameAs: anime.malId ? [`https://myanimelist.net/anime/${anime.malId}`] : undefined,
    };

    return Object.fromEntries(Object.entries(data).filter(([, value]) => value !== undefined));
}

export function websiteJsonLd(siteUrl: string) {
    return {
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: "Anitrack",
        url: `${siteUrl}/`,
        inLanguage: "es",
    };
}

/** Serializes JSON-LD for a <script> tag, escaping "<" so the content can't close the tag. */
export function serializeJsonLd(data: unknown) {
    return JSON.stringify(data).replace(/</g, "\\u003c");
}
