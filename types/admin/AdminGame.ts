import type { AnimeOption, CharactersSolution, GameSlug } from "@/types/games/Game";

export type MaterialStatus = "PENDING" | "APPROVED" | "DISCARDED";
export type GameDifficulty = "EASY" | "MEDIUM" | "HARD";

export interface GameMaterial {
    id: string;
    status: MaterialStatus;
    difficulty: GameDifficulty;
    lastUsedOn: string | null;
    anime: AnimeOption;
    preview: { label: string | null; images: string[] };
}

export interface MaterialPage {
    total: number;
    items: GameMaterial[];
}

export interface GameStock {
    game: GameSlug;
    daysLeft: number;
}

export interface AdminRound {
    id: string;
    position: number;
    difficulty: GameDifficulty | null;
    automatic: boolean;
    voided: boolean;
    replaceable: boolean;
    view: { frames?: string[]; portraits?: string[] };
    solution: { anime?: AnimeOption; characters?: CharactersSolution["characters"] };
}

export interface AdminChallenge {
    game: GameSlug;
    rounds: AdminRound[];
}
