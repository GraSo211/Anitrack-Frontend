"use server";

import { AnimeCharacter, PageResult } from "@/types/anime/AnimeExtras";

export const getAnimeCharacters = async (id: number, page: number): Promise<PageResult<AnimeCharacter> | null> => {
    if (!process.env.BACKEND_URL) {
        console.error("BACKEND_URL no está definida");
        return null;
    }
    try {
        const response = await fetch(`${process.env.BACKEND_URL}/api/v1/anime/${id}/characters?page=${page}`, {
            method: "GET",
            next: {
                revalidate: 86400, // 1 día
            },
        });

        if (response.status === 404) {
            return null;
        }
        if (!response.ok) {
            throw new Error(`Error status: ${response.status}`);
        }

        return (await response.json()) as PageResult<AnimeCharacter>;
    } catch (error) {
        console.error("Fallo de fetch getAnimeCharacters:", error);
        throw error;
    }
};
