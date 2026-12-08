/** Cache tag of the anime detail fetch: `a` = AniList id, `m` = MyAnimeList id. */
export const animeCacheTag = (source: "a" | "m", id: number) => `anime:${source}-${id}`;
