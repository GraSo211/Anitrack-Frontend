"use server";

import { cookies } from "next/headers";
import { AnimeList } from "@/types/anime/Anime";
import { getAnimeList } from "./getAnimeList";

/** The signed-in user's list, read from the session cookie. Null when there is no session. */
export const getMyAnimeList = async (status?: string): Promise<AnimeList | null> => {
    const token = (await cookies()).get("access_token")?.value;
    if (!token) return null;
    return getAnimeList(token, status);
};
