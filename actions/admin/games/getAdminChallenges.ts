"use server";

import type { AdminChallenge } from "@/types/admin/AdminGame";
import { adminGameRequest } from "@/utils/games/adminGameApi";

export const getAdminChallenges = async (day: "hoy" | "manana"): Promise<AdminChallenge[] | null> => {
    const response = await adminGameRequest(`/challenges?day=${encodeURIComponent(day)}`);
    return response?.ok ? response.json() : null;
};
