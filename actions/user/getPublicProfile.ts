"use server";

import type { PublicProfile } from "@/types/user/PublicProfile";

/** Profile its owner chose to share, or null when there is none. Throws when the backend fails. */
export const getPublicProfile = async (username: string): Promise<PublicProfile | null> => {
    if (!/^[A-Za-z0-9_-]{2,16}$/.test(username)) return null;

    // Never cached: turning the profile off must take effect at once.
    const response = await fetch(`${process.env.BACKEND_URL}/api/v1/profiles/${username}`, { cache: "no-store" });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`Error status: ${response.status}`);
    return response.json();
};
