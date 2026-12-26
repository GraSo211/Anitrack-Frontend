import type { MetadataRoute } from "next";
import { getReleasingAnimes } from "@/actions/animes/getReleasingAnimes";
import { getFilteredAnimes } from "@/actions/animes/getFilteredAnimes";
import { getSiteUrl } from "@/utils/siteUrl";

export const revalidate = 86400; // 1 day

const POPULAR_ANIME_COUNT = 50;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const siteUrl = getSiteUrl();
    const now = new Date();

    const staticPages: MetadataRoute.Sitemap = [
        { url: `${siteUrl}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
        { url: `${siteUrl}/en-emision`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
        { url: `${siteUrl}/animes`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
        { url: `${siteUrl}/juegos`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
        { url: `${siteUrl}/terminos`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
        { url: `${siteUrl}/privacidad`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    ];

    const [releasing, popular] = await Promise.all([
        getReleasingAnimes().catch(() => null),
        getFilteredAnimes({ cant: POPULAR_ANIME_COUNT }).catch(() => null),
    ]);

    const ids = new Set<number>();
    for (const anime of [...(releasing ?? []), ...(popular ?? [])]) {
        if (typeof anime?.id === "number") ids.add(anime.id);
    }

    const animePages: MetadataRoute.Sitemap = [...ids].map((id) => ({
        url: `${siteUrl}/anime/a-${id}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.7,
    }));

    return [...staticPages, ...animePages];
}
