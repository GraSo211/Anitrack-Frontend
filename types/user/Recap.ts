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
    /** The owner already checked which anime belong to the year. */
    confirmed: boolean;
    options: RecapOption[];
    recap: Recap | null;
};
