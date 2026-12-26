"use server";

import { adminGameRequest } from "@/utils/games/adminGameApi";

export const replaceRound = async (roundId: string): Promise<{ ok: boolean; error?: string }> => {
    const response = await adminGameRequest(`/challenges/${encodeURIComponent(roundId)}/replace`, { method: "POST" });
    if (response?.ok) return { ok: true };
    const body: { error?: string } = (await response?.json().catch(() => null)) ?? {};
    return { ok: false, error: body.error ?? "No se pudo cambiar la ronda" };
};
