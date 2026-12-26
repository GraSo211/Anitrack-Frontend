import type { AnimeStatus, ListStatusUpdate } from "@/types/anime/Anime";

type Saved = Pick<AnimeStatus, "status" | "numEpisodes" | "rewatching" | "startDate" | "finishDate">;

/** Today in the user's time zone, as YYYY-MM-DD. */
export const localToday = () => new Date().toLocaleDateString("en-CA");

/**
 * Adds today as start or finish date when the change begins or completes the anime.
 * Saved dates are never replaced, and a rewatch keeps the ones from the first time.
 */
export function withAutoDates(saved: Saved, changes: ListStatusUpdate, today = localToday()): ListStatusUpdate {
    if (saved.rewatching || changes.rewatching !== undefined) return changes;

    const completes = changes.status === "completed" && saved.status !== "completed";
    const starts =
        saved.numEpisodes === 0 &&
        !completes &&
        ((changes.status === "watching" && saved.status !== "watching") || (changes.numEpisodes ?? 0) > 0);

    return {
        ...(starts && !saved.startDate && { startDate: today }),
        ...(completes && !saved.finishDate && { finishDate: today }),
        ...changes,
    };
}
