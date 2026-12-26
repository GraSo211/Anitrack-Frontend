import type { Metadata } from "next";
import { openGraph } from "@/utils/openGraph";

const NAMES_IN_DESCRIPTION = 4;

/** Canonical path of a people sub-page: page 1 is the base path, later pages live at `/N`. */
export function peoplePagePath(basePath: string, pagina: number): string {
    return pagina > 1 ? `${basePath}/${pagina}` : basePath;
}

export function peopleMetadata(label: string, animeTitle: string, basePath: string, pagina: number, noindex = false, names: string[] = []): Metadata {
    const title = `${label} de ${animeTitle}`;
    const shown = names.slice(0, NAMES_IN_DESCRIPTION);
    const description = shown.length > 0
        ? `${title}: ${shown.join(", ")}${names.length > shown.length ? " y más" : ""}. Mirá la lista completa en Anitrack.`
        : `${title} en Anitrack.`;
    const canonical = peoplePagePath(basePath, pagina);

    return {
        title,
        description,
        alternates: { canonical },
        openGraph: openGraph({ title: `${title} | Anitrack`, description, url: canonical }),
        ...(noindex && { robots: { index: false } }),
    };
}
