import type { AnimeRanking } from "@/types/anime/AnimeExtras";

const SEASONS: Record<string, string> = {
    WINTER: "invierno",
    SPRING: "primavera",
    SUMMER: "verano",
    FALL: "otoño",
};

const FORMATS: Record<string, string> = {
    MOVIE: "película",
    OVA: "OVA",
    ONA: "ONA",
    SPECIAL: "especial",
    TV_SHORT: "TV corta",
    MUSIC: "video musical",
};

function group(r: AnimeRanking): number {
    if (r.allTime) return 0;
    return r.season ? 2 : 1;
}

export function selectRankings(rankings: AnimeRanking[] | null | undefined, max = 3): AnimeRanking[] {
    if (!rankings) return [];
    return [...rankings]
        .sort((a, b) => group(a) - group(b) || a.rank - b.rank)
        .slice(0, max);
}

export function rankingLabel(r: AnimeRanking): string {
    const kind = r.type === "RATED" ? "Mejor valorado" : "Más popular";
    const format = r.format !== "TV" && FORMATS[r.format] ? ` (${FORMATS[r.format]})` : "";
    let scope: string;
    if (r.allTime) scope = "histórico";
    else {
        const season = r.season ? SEASONS[r.season] : null;
        scope = [season, r.year].filter(Boolean).join(" ");
    }
    return `#${r.rank} ${kind}${format}${scope ? ` · ${scope}` : ""}`;
}
