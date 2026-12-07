"use server";

import { cookies } from "next/headers";
import { getAnimeStatus } from "./getAnimeStatus";

/** The signed-in user's status for one anime (by MAL id). Null when there is no session. */
export const getMyAnimeStatus = async (malId: number) => {
    const token = (await cookies()).get("access_token")?.value;
    if (!token) return null;
    return getAnimeStatus(token, malId);
};
