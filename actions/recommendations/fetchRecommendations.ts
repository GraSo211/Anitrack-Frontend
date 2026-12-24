import { unstable_rethrow } from "next/navigation";
import type { Recommendations } from "@/types/anime/Recommendation";

/**
 * Plain helper (not a server action) shared by the actions, which differ in what they do
 * with an expired session. Null on error.
 */
export const fetchRecommendations = async (token: string, cant: number): Promise<Recommendations | "unauthorized" | null> => {
    if (!process.env.BACKEND_URL) {
        console.error("BACKEND_URL no está definida");
        return null;
    }
    try {
        const params = new URLSearchParams({ cant: String(cant) });

        const response = await fetch(`${process.env.BACKEND_URL}/api/v1/recommendations?${params.toString()}`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "Cookie": `access_token=${token}`
            },
        });

        if (response.status === 401) {
            return "unauthorized";
        }

        if (!response.ok) {
            throw new Error(`Error status: ${response.status}`);
        }

        const data: Recommendations = await response.json();

        return data;
    } catch (error) {
        unstable_rethrow(error);
        console.error("Fallo de fetch fetchRecommendations:", error);
        return null;
    }
};
