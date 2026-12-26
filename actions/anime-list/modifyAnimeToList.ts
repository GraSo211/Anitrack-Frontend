"use server";

import { AnimeStatus, ListStatusUpdate } from "@/types/anime/Anime";
import { cookies } from "next/headers";

export const modifyAnimeToList = async (id: number, update: ListStatusUpdate): Promise<AnimeStatus | null> => {
    if (!process.env.BACKEND_URL) {
        console.error("BACKEND_URL no está definida");
        return null;
    }

    if (!id) return null;

    const token = (await cookies()).get("access_token")?.value;
    if (!token) return null;

    try {
        const response = await fetch(`${process.env.BACKEND_URL}/api/v1/animeList/${id}/update`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                "Cookie":`access_token=${token}`
            },
            body: JSON.stringify(update)
        });

        if (!response.ok) {
            throw new Error(`Error status: ${response.status}`);
        }

        const data: AnimeStatus = await response.json();

        return data;
    } catch (error) {
        console.error("Fallo de fetch modifyAnimeToList:", error);
        return null;
    }
};
