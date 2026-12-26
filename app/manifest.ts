import type { MetadataRoute } from "next";
import { SITE_DESCRIPTION } from "@/utils/openGraph";

export default function manifest(): MetadataRoute.Manifest {
    return {
        id: "/",
        name: "Anitrack",
        short_name: "Anitrack",
        description: SITE_DESCRIPTION,
        lang: "es",
        start_url: "/en-emision",
        scope: "/",
        display: "standalone",
        background_color: "#111112",
        theme_color: "#111112",
        icons: [
            { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
            { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
            { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
    };
}
