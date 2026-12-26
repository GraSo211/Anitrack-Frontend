import type { Metadata } from "next";
import { openGraph } from "@/utils/openGraph";

/** Metadata of a fixed page: same title and description for search results and share previews. */
export function pageMetadata({ path, title, description, robots }: {
    path: string;
    title: string;
    description: string;
    robots?: Metadata["robots"];
}): Metadata {
    return {
        title,
        description,
        alternates: { canonical: path },
        openGraph: openGraph({ url: path, title: `${title} | Anitrack`, description }),
        ...(robots && { robots }),
    };
}
