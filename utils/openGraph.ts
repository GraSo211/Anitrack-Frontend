import type { Metadata } from "next";

export const SITE_DESCRIPTION = "Llevá el control de los animes que ves, descubrí los estrenos de la temporada y organizá tus pendientes en un solo lugar.";

type OpenGraph = NonNullable<Metadata["openGraph"]>;

/**
 * Next replaces the parent's openGraph object instead of merging it, so every page
 * that sets openGraph has to repeat these shared fields.
 */
export const BASE_OPEN_GRAPH = {
    type: "website",
    locale: "es_419",
    siteName: "Anitrack",
} as const;

export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 };

/** Every page's share card lives at /og + its own path (see app/og/[...path]/route.tsx). */
export function shareImagePath(pagePath: string): string {
    return `/og${pagePath === "/" ? "/inicio" : pagePath}`;
}

/** Also feeds the Twitter card: Next copies title, description and image from here. */
export function openGraph(fields: { url: string; title: string; description: string }): OpenGraph {
    return {
        ...BASE_OPEN_GRAPH,
        ...fields,
        images: [{ url: shareImagePath(fields.url), ...SHARE_IMAGE_SIZE, type: "image/jpeg", alt: fields.title }],
    };
}
