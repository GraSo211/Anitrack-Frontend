import type { GameSlug } from "@/types/games/Game";

export const GAMES: Record<GameSlug, { name: string; tagline: string }> = {
    escena: { name: "Escena", tagline: "Adiviná el anime por sus capturas" },
    personajes: { name: "Personajes", tagline: "Poné nombre a cuatro caras por ronda" },
    openings: { name: "Openings", tagline: "Reconocé el anime por su opening" },
    anidle: { name: "Anidle", tagline: "Un anime secreto y diez intentos" },
};

export const MAX_SCORE = 10_000;

export const formatPoints = (points: number) => `${points.toLocaleString("es-AR")} pts`;
