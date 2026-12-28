import type { GameSlug } from "@/types/games/Game";

export const GAMES: Record<GameSlug, { name: string; tagline: string }> = {
    escena: { name: "Escena", tagline: "Adiviná el anime por sus capturas" },
    personajes: { name: "Personajes", tagline: "Poné nombre a cuatro caras por ronda" },
    openings: { name: "Openings", tagline: "Reconocé el anime por su opening" },
    anidle: { name: "Anidle", tagline: "Un anime secreto y diez intentos" },
};

export const DIFFICULTY_LABELS = { EASY: "Fácil", MEDIUM: "Media", HARD: "Difícil" } as const;

export const MAX_SCORE = 10_000;

export const formatPoints = (points: number) => `${points.toLocaleString("es-AR")} pts`;

/** Lo que vale una ronda de Escena según el nivel; espejo de GameRules.LEVEL_POINTS del backend. */
export const LEVEL_POINTS = [2_000, 1_500, 1_000, 500];

/** Lo mismo para Openings; espejo de GameRules.OPENING_POINTS. */
export const OPENING_POINTS = [2_000, 1_000, 500];

/** Los archivos se piden por token: la dirección original podría delatar el anime. */
export const mediaUrl = (token: string) => `/api/games/media/${token}`;
