import { unstable_rethrow } from "next/navigation";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { getRecap } from "@/actions/user/recap";
import RecapCard, { RECAP_IMAGE_SIZE, recapCoverSizes } from "@/components/og/RecapCard";
import { imageFonts } from "@/utils/og/fonts";
import { loadBackdrop, loadImage } from "@/utils/og/loadImage";
import { featuredAnime } from "@/utils/recapAnime";
import { parseRecapYear } from "@/utils/recapSeason";

/** The recap is private: neither the CDN nor the browser may keep it. */
const PRIVATE = { "Cache-Control": "private, no-store" };

/** Vertical image of the signed-in user's recap. */
export async function GET(_request: Request, { params }: { params: Promise<{ ano: string }> }) {
    const year = parseRecapYear((await params).ano);
    if (!year) return new Response(null, { status: 404, headers: PRIVATE });

    try {
        const view = await getRecap(year);
        if (!view?.recap) return new Response(null, { status: 404, headers: PRIVATE });

        const sources = featuredAnime(view.recap).flatMap(({ cover }) => cover ?? []).slice(0, 3);
        const sizes = recapCoverSizes(sources.length);
        const [covers, backdrop, fonts] = await Promise.all([
            Promise.all(sources.map((src, index) => loadImage(src, sizes[index].width, sizes[index].height))),
            sources.length > 0 ? loadBackdrop(sources[0], RECAP_IMAGE_SIZE.width, RECAP_IMAGE_SIZE.height) : null,
            imageFonts(),
        ]);
        const card = <RecapCard view={view} recap={view.recap} covers={covers.filter((cover) => cover !== null)} backdrop={backdrop} />;
        const png = await new ImageResponse(card, { ...RECAP_IMAGE_SIZE, fonts }).arrayBuffer();
        const jpeg = await sharp(Buffer.from(png)).jpeg({ quality: 88, mozjpeg: true }).toBuffer();
        return new Response(new Uint8Array(jpeg), { headers: { ...PRIVATE, "Content-Type": "image/jpeg" } });
    } catch (error) {
        unstable_rethrow(error);
        console.error("No se pudo armar la imagen del recap:", error);
        return new Response(null, { status: 503, headers: PRIVATE });
    }
}
