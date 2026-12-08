"use server";

import { updateTag } from "next/cache";

import { animeCacheTag } from "@/utils/animeCacheTag";
import { isTranslationPending } from "@/utils/translationPending";

import { getAnimeById } from "./getAnimeById";
import { getAnimeByMalId } from "./getAnimeByMalId";

const isValidId = (id: unknown): id is number => typeof id === "number" && Number.isSafeInteger(id) && id > 0;

/**
 * Called by the detail page when it was rendered while the Spanish description was still
 * pending. If the backend has it now, the cached anime (and with it the ISR page) is expired
 * so the next render shows it, instead of keeping the English text for the whole revalidate
 * window. Returns whether the translation is ready.
 */
export async function refreshAnimeTranslation(anilistId: number, malId: number | null): Promise<boolean> {
    if (!process.env.BACKEND_URL || !isValidId(anilistId)) {
        return false;
    }
    try {
        // Only cached copies that are actually pending get expired, so calling this action
        // can't be used to force regenerations of pages that are already fine.
        const staleTags: string[] = [];
        const cachedByAnilist = await getAnimeById(anilistId);
        if (cachedByAnilist && isTranslationPending(cachedByAnilist)) {
            staleTags.push(animeCacheTag("a", anilistId));
        }
        if (isValidId(malId)) {
            const cachedByMal = await getAnimeByMalId(malId);
            if (cachedByMal?.id === anilistId && isTranslationPending(cachedByMal)) {
                staleTags.push(animeCacheTag("m", malId));
            }
        }
        if (staleTags.length === 0) {
            return Boolean(cachedByAnilist?.descriptionTranslated);
        }

        // Not cached: it has to see the backend's current state. It also restarts the
        // translation in the backend if an earlier attempt failed.
        const response = await fetch(`${process.env.BACKEND_URL}/api/v1/anime/${anilistId}`, { cache: "no-store" });
        if (!response.ok) {
            return false;
        }
        const fresh: { descriptionTranslated?: boolean } = await response.json();
        if (!fresh.descriptionTranslated) {
            return false;
        }
        staleTags.forEach((tag) => updateTag(tag));
        return true;
    } catch (error) {
        console.error("Fallo de fetch refreshAnimeTranslation:", error);
        return false;
    }
}
