"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

export const removeHiddenAiringAnime = async (anilistId: number): Promise<boolean | null> => {
    if (!process.env.BACKEND_URL) {
        console.error("BACKEND_URL no está definida");
        return null;
    }

    try {
        const token = (await cookies()).get("access_token")?.value;
        if (!token) {
            console.error("No hay access_token para mostrar anime");
            return null;
        }

        const response = await fetch(`${process.env.BACKEND_URL}/api/v1/admin/hidden-airing/${anilistId}`, {
            method: "DELETE",
            headers: { "Cookie": `access_token=${token}` },
        });

        if (!response.ok) {
            throw new Error(`Error status: ${response.status}`);
        }

        revalidatePath("/en-emision");
        return true;
    } catch (error) {
        console.error("Fallo de fetch removeHiddenAiringAnime:", error);
        return null;
    }
};
