import type { Anime } from "@/types/anime/Anime";

/**
 * Whether the description is still English but a Spanish translation may show up soon.
 * Responses cached from the backend before `descriptionTranslationPending` existed don't carry
 * the field: an untranslated one counts as pending so it gets refreshed instead of staying
 * English until the cache expires.
 */
export function isTranslationPending(
    anime: Pick<Anime, "description" | "descriptionTranslated" | "descriptionTranslationPending">,
): boolean {
    if (!anime.description) {
        return false;
    }
    return anime.descriptionTranslationPending ?? anime.descriptionTranslated !== true;
}
