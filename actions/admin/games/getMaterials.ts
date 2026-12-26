"use server";

import type { MaterialPage, MaterialStatus } from "@/types/admin/AdminGame";
import type { GameSlug } from "@/types/games/Game";
import { adminGameRequest } from "@/utils/games/adminGameApi";

export const getMaterials = async (game: GameSlug, status: MaterialStatus, page = 0): Promise<MaterialPage | null> => {
    const response = await adminGameRequest(`/materials?${new URLSearchParams({ game, status, page: String(page) })}`);
    return response?.ok ? response.json() : null;
};
