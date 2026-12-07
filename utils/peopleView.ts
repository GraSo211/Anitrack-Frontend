import type { PageResult } from "@/types/anime/AnimeExtras";

export type PeopleView = "notFound" | "empty" | "list";

export function peopleView<T>(result: PageResult<T> | null): PeopleView {
    if (!result) return "notFound";
    return result.items.length === 0 ? "empty" : "list";
}
