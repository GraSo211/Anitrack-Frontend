import type { EnrichedAnimeItem } from "@/actions/anime-list/getAnimeListEnriched";
import type { ListStatusUpdate } from "@/types/anime/Anime";

type Progress = Pick<EnrichedAnimeItem, "status" | "episodesWatched" | "episodes" | "isRewatching">;

/** What to save when one more episode is watched. Null when there is nothing left to add. */
export function nextEpisodeUpdate(item: Progress, timesRewatched = 0): ListStatusUpdate | null {
    const total = item.episodes || null;
    const numEpisodes = (item.episodesWatched ?? 0) + 1;
    if (total !== null && numEpisodes > total) return null;
    const isLast = numEpisodes === total;

    if (item.isRewatching) {
        return isLast ? { numEpisodes, rewatching: false, timesRewatched: timesRewatched + 1 } : { numEpisodes };
    }
    if (item.status === "completed") return null;
    return { status: isLast ? "completed" : "watching", numEpisodes };
}
