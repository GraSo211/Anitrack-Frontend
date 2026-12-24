import type { AnimeCard } from "@/types/anime/Anime";

export type Recommendation = {
    anime: AnimeCard;
    /** 1 o 2 títulos de animes que le gustaron al usuario. */
    becauseOf: string[];
};

export type Recommendations = {
    /** Cantidad de animes que le gustaron usados como base del cálculo (máximo 25). */
    basedOn: number;
    recommendations: Recommendation[];
};
