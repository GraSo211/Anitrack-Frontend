import type { Anime } from "@/types/anime/Anime";

/** Single public URL per anime: AniList id, so /anime/m-{malId} doesn't duplicate /anime/a-{id}. */
export function canonicalAnimePath(anime: Anime, requestedId: string) {
    return typeof anime.id === "number" ? `/anime/a-${anime.id}` : `/anime/${requestedId}`;
}
