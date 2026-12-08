"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

export const addHiddenAiringAnime = async (anilistId: number, title?: string): Promise<boolean | null> => {
    if (!process.env.BACKEND_URL) {
        console.error("BACKEND_URL no está definida");
        return null;
    }

    try {
        const token = (await cookies()).get("access_token")?.value;
        if (!token) {
            console.error("No hay access_token para ocultar anime");
            return null;
        }

        const response = await fetch(`${process.env.BACKEND_URL}/api/v1/admin/hidden-airing`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Cookie": `access_token=${token}`,
            },
            body: JSON.stringify({ anilistId, title }),
        });

        if (!response.ok) {
            throw new Error(`Error status: ${response.status}`);
        }

        revalidatePath("/en-emision");
        return true;
    } catch (error) {
        console.error("Fallo de fetch addHiddenAiringAnime:", error);
        return null;
    }
};
