"use server";

import { Anime } from "@/types/anime/Anime";
import { animeCacheTag } from "@/utils/animeCacheTag";

export const getAnimeByMalId = async (id: number): Promise<Anime | null> => {
    if (!process.env.BACKEND_URL) {
        console.error("BACKEND_URL no está definida");
        return null;
    }
    try {
        const response = await fetch(`${process.env.BACKEND_URL}/api/v1/anime/mal/${id}`, {
            method: "GET",
            next: {
                revalidate: 86400, // 1 día
                // Lets refreshAnimeTranslation swap in the Spanish description as soon as it exists.
                tags: [animeCacheTag("m", id)],
            },
        });

        // Only a 404 means the anime doesn't exist. Any other failure is thrown so a cached
        // (ISR) anime page keeps its last good version instead of caching a false 404.
        if (response.status === 404) {
            return null;
        }
        if (!response.ok) {
            throw new Error(`Error status: ${response.status}`);
        }

        const data = await response.json();


        return data as Anime;
    } catch (error) {
        console.error("Fallo de fetch getAnimeByMalId:", error);
        throw error;
    }
};
