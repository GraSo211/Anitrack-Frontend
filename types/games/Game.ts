export type GameSlug = "escena" | "personajes" | "openings" | "anidle";
export type RankingPeriod = "hoy" | "mes" | "total";

export interface AnimeOption {
    id: number;
    title: string;
    english: string | null;
    year: number | null;
}

export interface TodayGame {
    game: GameSlug;
    available: boolean;
    status: "NEW" | "IN_PROGRESS" | "FINISHED";
    score: number | null;
    position: number | null;
}

export interface GamesToday {
    day: string;
    nextReset: string;
    streak: number;
    games: TodayGame[];
}

export interface RankingEntry {
    position: number;
    username: string;
    picture: string | null;
    score: number;
}

export interface Ranking {
    entries: RankingEntry[];
    me: RankingEntry | null;
}

export interface CharacterAnswer {
    name: string;
    animeId: number | null;
}

export interface Submission {
    animeId?: number;
    characters?: CharacterAnswer[];
    clue?: boolean;
}

/** `view` y `solution` dependen del juego. */
export interface RoundSummary<V = unknown, S = unknown> {
    position: number;
    points: number;
    voided: boolean;
    view: V;
    solution: S;
}

export interface Play<V = unknown, S = unknown> {
    playId: string;
    game: GameSlug;
    day: string;
    score: number;
    totalRounds: number;
    currentRound: number;
    finished: boolean;
    difficulty: "EASY" | "MEDIUM" | "HARD" | null;
    round: V | null;
    lastResult: { correct: boolean; roundClosed: boolean; points: number } | null;
    summary: RoundSummary<V, S>[];
}

export type AnidleKey = "genres" | "studio" | "year" | "season" | "format" | "source" | "episodes" | "score";

export interface AnidleCell {
    key: AnidleKey;
    value: string | number | string[] | null;
    match: "EXACT" | "PARTIAL" | "NONE";
    direction: "UP" | "DOWN" | null;
}

export interface AnidleView {
    attemptsLeft: number;
    pointsAvailable: number;
    guesses: { anime: AnimeOption; cells: AnidleCell[] }[];
    tags: string[];
}

export interface AnimeSolution {
    anime: AnimeOption;
}

export interface CharactersView {
    portraits: string[];
}

export interface CharactersSolution {
    characters: { name: string; anime: AnimeOption; nameCorrect: boolean; animeCorrect: boolean; points: number }[];
}

/** Lo que tienen en común las rondas con pistas (Escena y Openings). */
export interface LevelView {
    level: number;
    pointsAvailable: number;
    guesses: AnimeOption[];
    year: number | null;
    titleMask: string | null;
}

export interface SceneView extends LevelView {
    frames: string[];
    genres: string[];
}

export interface OpeningView extends LevelView {
    clip: string;
    /** Desde la segunda pista; falta en los retos anteriores a los videos. */
    video?: string | null;
    blurred?: boolean;
    artist: string | null;
}

export interface OpeningSolution extends AnimeSolution {
    song: string;
    artist: string | null;
    clip: string;
    video?: string | null;
}
