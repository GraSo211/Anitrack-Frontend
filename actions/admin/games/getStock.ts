"use server";

import type { GameStock } from "@/types/admin/AdminGame";
import { adminGameRequest } from "@/utils/games/adminGameApi";

export const getStock = async (): Promise<GameStock[] | null> => {
    const response = await adminGameRequest("/stock");
    return response?.ok ? response.json() : null;
};
