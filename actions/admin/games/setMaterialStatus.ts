"use server";

import type { MaterialStatus } from "@/types/admin/AdminGame";
import { adminGameRequest } from "@/utils/games/adminGameApi";

export const setMaterialStatus = async (id: string, status: MaterialStatus): Promise<{ ok: boolean; error?: string }> => {
    const response = await adminGameRequest(`/materials/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ status }) });
    if (response?.ok) return { ok: true };
    const body: { error?: string } = (await response?.json().catch(() => null)) ?? {};
    return { ok: false, error: body.error };
};
