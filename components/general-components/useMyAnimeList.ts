"use client";

import { useEffect, useState } from "react";
import { getMyAnimeList } from "@/actions/anime-list/getMyAnimeList";
import { AnimeList } from "@/types/anime/Anime";
import { useSession } from "./useSession";

/**
 * The signed-in user's list with the given status, loaded after hydration.
 * Null while loading, without a session, or when `enabled` is false.
 */
export function useMyAnimeList(status: string, enabled = true): AnimeList | null {
    const session = useSession(enabled);
    const [list, setList] = useState<AnimeList | null>(null);

    useEffect(() => {
        if (!enabled || session !== "authenticated") return;
        let cancelled = false;
        getMyAnimeList(status).then((data) => {
            if (!cancelled) setList(data);
        });
        return () => {
            cancelled = true;
        };
    }, [enabled, session, status]);

    return list;
}
