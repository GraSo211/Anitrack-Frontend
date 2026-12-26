"use server";

import { cookies } from "next/headers";

export const removeAnimeFromList = async (id: number): Promise<boolean> => {
    if (!process.env.BACKEND_URL) {
        console.error("BACKEND_URL no está definida");
        return false;
    }
    if (!id) return false;
    const token = (await cookies()).get("access_token")?.value;
    if (!token) return false;

    try {
        const response = await fetch(`${process.env.BACKEND_URL}/api/v1/animeList/${id}`, {
            method: "DELETE",
            headers: { Cookie: `access_token=${token}` },
        });
        if (!response.ok) throw new Error(`Error status: ${response.status}`);
        return true;
    } catch (error) {
        console.error("Fallo de fetch removeAnimeFromList:", error);
        return false;
    }
};
