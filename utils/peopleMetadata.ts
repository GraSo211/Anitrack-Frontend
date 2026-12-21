import type { Metadata } from "next";
import { openGraph } from "@/utils/openGraph";

/** Canonical path of a people sub-page: page 1 is the base path, later pages live at `/N`. */
export function peoplePagePath(basePath: string, pagina: number): string {
    return pagina > 1 ? `${basePath}/${pagina}` : basePath;
}

export function peopleMetadata(label: string, animeTitle: string, basePath: string, pagina: number, noindex = false): Metadata {
    const title = `${label} de ${animeTitle}`;
    const description = `${title} en Anitrack.`;
    const canonical = peoplePagePath(basePath, pagina);

    return {
        title,
        description,
        alternates: { canonical },
        openGraph: openGraph({ title, description, url: canonical }),
        ...(noindex && { robots: { index: false } }),
    };
}
