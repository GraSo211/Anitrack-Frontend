"use server";

import { HiddenAiringAnime } from "@/types/admin/HiddenAiringAnime";
import { cookies } from "next/headers";

export const getHiddenAiringAnimes = async (): Promise<HiddenAiringAnime[] | null> => {
    if (!process.env.BACKEND_URL) {
        console.error("BACKEND_URL no está definida");
        return null;
    }

    try {
        const token = (await cookies()).get("access_token")?.value;
        if (!token) {
            console.error("No hay access_token para listar animes ocultos");
            return null;
        }

        const response = await fetch(`${process.env.BACKEND_URL}/api/v1/admin/hidden-airing`, {
            method: "GET",
            headers: { "Cookie": `access_token=${token}` },
            cache: "no-store",
        });

        if (!response.ok) {
            throw new Error(`Error status: ${response.status}`);
        }

        return (await response.json()) as HiddenAiringAnime[];
    } catch (error) {
        console.error("Fallo de fetch getHiddenAiringAnimes:", error);
        return null;
    }
};
