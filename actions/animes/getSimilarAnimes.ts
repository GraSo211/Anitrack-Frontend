import type { AnimeCard } from "@/types/anime/Anime";

/** Plain helper (not a server action) behind `/api/animes/[id]/similar`. Public endpoint. `id` is the AniList id. Null on error, including an unknown anime. */
export const getSimilarAnimes = async (id: number, cant: number): Promise<AnimeCard[] | null> => {
    if (!process.env.BACKEND_URL) {
        console.error("BACKEND_URL no está definida");
        return null;
    }

    try {
        const params = new URLSearchParams({ cant: String(cant) });
        const response = await fetch(`${process.env.BACKEND_URL}/api/v1/anime/${id}/similar?${params.toString()}`, {
            method: "GET",
        });

        if (!response.ok) {
            throw new Error(`Error status: ${response.status}`);
        }

        const data: AnimeCard[] = await response.json();

        return data;
    } catch (error) {
        console.error("Fallo de fetch getSimilarAnimes:", error);
        return null;
    }
};
