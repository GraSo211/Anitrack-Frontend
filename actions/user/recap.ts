"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Anime } from "@/types/anime/Anime";
import type { RecapMedia, RecapTrack, RecapView } from "@/types/user/Recap";

const request = async (year: number, init?: RequestInit): Promise<Response> => {
    const token = (await cookies()).get("access_token")?.value;
    if (!token) redirect("/iniciar-sesion");
    const response = await fetch(`${process.env.BACKEND_URL}/api/v1/recap/${Number(year)}`, {
        ...init,
        headers: { "Content-Type": "application/json", Cookie: `access_token=${token}` },
        cache: "no-store",
    });
    if (response.status === 401) redirect("/iniciar-sesion");
    return response;
};

/** Recap of the signed-in user, or null when that year has none. Throws when the backend fails. */
export const getRecap = async (year: number): Promise<RecapView | null> => {
    const response = await request(year);
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`Error status: ${response.status}`);
    return response.json();
};

/** Keeps which anime belong to the year and returns the recap made with them. */
export const saveRecap = async (year: number, animeIds: number[]): Promise<RecapView> => {
    const response = await request(year, { method: "PUT", body: JSON.stringify({ animeIds }) });
    if (!response.ok) throw new Error(`Error status: ${response.status}`);
    return response.json();
};

const idsQuery = (ids: number[]) => ids.map((id) => `ids=${Number(id)}`).join("&");

/** Banners and openings of the recap's anime, prepared in the order given. Only decoration: whatever fails is left out. */
export const getRecapMedia = async (malIds: number[]): Promise<RecapMedia> => {
    const media: RecapMedia = { banners: {}, tracks: {} };
    const token = (await cookies()).get("access_token")?.value;
    if (!token || malIds.length === 0) return media;
    try {
        const details = await fetch(`${process.env.BACKEND_URL}/api/v1/anime/batch?${idsQuery(malIds.slice(0, 12))}`, { cache: "no-store" });
        if (!details.ok) throw new Error(`Error status: ${details.status}`);
        const animes: Anime[] = await details.json();
        for (const { malId, bannerImage } of animes) {
            if (bannerImage) media.banners[malId] = bannerImage;
        }
        if (animes.length === 0) return media;
        animes.sort((a, b) => malIds.indexOf(a.malId) - malIds.indexOf(b.malId));

        const music = await fetch(`${process.env.BACKEND_URL}/api/v1/recap/music?${idsQuery(animes.map(({ id }) => id))}`, {
            headers: { Cookie: `access_token=${token}` },
            cache: "no-store",
        });
        if (!music.ok) throw new Error(`Error status: ${music.status}`);
        for (const { anilistId, ...track } of (await music.json()) as (RecapTrack & { anilistId: number })[]) {
            const anime = animes.find(({ id }) => id === anilistId);
            if (anime) media.tracks[anime.malId] = track;
        }
    } catch (error) {
        console.error("Fallo de fetch getRecapMedia:", error);
    }
    return media;
};
