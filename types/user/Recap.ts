import type { GameSlug } from "@/types/games/Game";

export type RecapOption = {
    /** MyAnimeList id. */
    id: number;
    title: string;
    cover: string | null;
    score: number;
    /** SURE: finished or premiered that year. MAYBE: no finish date, but edited that year. */
    reason: "SURE" | "MAYBE" | "OTHER";
    selected: boolean;
};

export type RecapTitle = {
    id: number;
    title: string;
    cover: string | null;
    score: number;
    episodes: number;
    minutes: number;
};

/** Parts without enough data are null or empty, and get no slide. */
export type Recap = {
    animes: number;
    episodes: number;
    minutes: number;
    genres: { name: string; count: number }[];
    studio: { name: string; count: number; animes: RecapTitle[] } | null;
    topRated: RecapTitle[];
    longest: RecapTitle | null;
    /** Average scores over the anime that have both. */
    scores: { mine: number; community: number; count: number } | null;
    games: { played: number; bestStreak: number; anidlesSolved: number; favorite: GameSlug } | null;
};

export type RecapView = {
    year: number;
    username: string;
    options: RecapOption[];
    /** Null when the list has no anime of that year. */
    recap: Recap | null;
};

/** What the announcement shows. */
export type RecapPreview = { animes: number; episodes: number; minutes: number; covers: string[] };

export type RecapTrack = { song: string; artist: string | null; token: string };

/** Extras by MyAnimeList id. An anime may have no banner or no opening. */
export type RecapMedia = { banners: Record<number, string>; tracks: Record<number, RecapTrack> };
