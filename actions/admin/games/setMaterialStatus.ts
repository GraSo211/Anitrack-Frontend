"use server";

import type { MaterialStatus } from "@/types/admin/AdminGame";
import { adminGameRequest } from "@/utils/games/adminGameApi";

export const setMaterialStatus = async (id: string, status: MaterialStatus): Promise<boolean | null> => {
    const response = await adminGameRequest(`/materials/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ status }) });
    return response?.ok ? true : null;
};
