import type { AnimeOption, CharactersSolution, GameSlug } from "@/types/games/Game";

export type MaterialStatus = "PENDING" | "APPROVED" | "DISCARDED";
export type GameDifficulty = "EASY" | "MEDIUM" | "HARD";

export interface GameMaterial {
    id: string;
    status: MaterialStatus;
    difficulty: GameDifficulty;
    lastUsedOn: string | null;
    anime: AnimeOption;
    preview: { label: string | null; images: string[]; audio: string | null };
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
    view: { frames?: string[]; portraits?: string[]; clip?: string };
    solution: { anime?: AnimeOption; song?: string; characters?: CharactersSolution["characters"] };
}

export interface AdminChallenge {
    game: GameSlug;
    rounds: AdminRound[];
}
