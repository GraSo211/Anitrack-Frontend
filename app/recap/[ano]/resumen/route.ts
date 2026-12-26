import { unstable_rethrow } from "next/navigation";
import { after } from "next/server";
import { getRecap, getRecapMedia } from "@/actions/user/recap";
import type { RecapPreview } from "@/types/user/Recap";
import { featuredAnime } from "@/utils/recapAnime";
import { parseRecapYear } from "@/utils/recapSeason";

const PRIVATE = { "Cache-Control": "private, no-store" };
const MAX_COVERS = 3;

/** Figures and covers for the announcement. Whoever sees it may open the recap next, so its music gets ready too. */
export async function GET(_request: Request, { params }: { params: Promise<{ ano: string }> }) {
    const year = parseRecapYear((await params).ano);
    if (!year) return new Response(null, { status: 404, headers: PRIVATE });

    try {
        const recap = (await getRecap(year))?.recap;
        if (!recap) return new Response(null, { status: 404, headers: PRIVATE });

        const { animes, episodes, minutes } = recap;
        const featured = featuredAnime(recap);
        after(() => getRecapMedia(featured.map(({ id }) => id)));
        const preview: RecapPreview = { animes, episodes, minutes, covers: featured.flatMap(({ cover }) => cover ?? []).slice(0, MAX_COVERS) };
        return Response.json(preview, { headers: PRIVATE });
    } catch (error) {
        unstable_rethrow(error);
        console.error("No se pudo resumir el recap:", error);
        return new Response(null, { status: 503, headers: PRIVATE });
    }
}
