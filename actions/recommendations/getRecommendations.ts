"use server";

import { redirect } from "next/navigation";
import { fetchRecommendations } from "@/actions/recommendations/fetchRecommendations";
import type { Recommendations } from "@/types/anime/Recommendation";

export const getRecommendations = async (token: string, cant: number): Promise<Recommendations | null> => {
    const result = await fetchRecommendations(token, cant);

    if (result === "unauthorized") {
        redirect("/iniciar-sesion");
    }

    return result;
};
