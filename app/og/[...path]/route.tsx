import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import ShareCard, { TILE_SIZE } from "@/components/og/ShareCard";
import { SHARE_IMAGE_SIZE } from "@/utils/openGraph";
import { getShareCard, type ShareCardData, type Tile } from "@/utils/og/cards";
import { loadImage } from "@/utils/og/loadImage";

// A complete card is kept by the CDN for a day; one that lost its pictures is retried soon.
const CACHE_COMPLETE = "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800";
/** Profiles change, and their owner can turn them off. */
const CACHE_PROFILE = "public, max-age=300, s-maxage=3600";
const CACHE_INCOMPLETE = "public, max-age=0, s-maxage=60";

const font = (weight: string) => readFile(join(process.cwd(), "assets/fonts", `Montserrat-${weight}.ttf`));

async function withLoadedImages(card: ShareCardData): Promise<ShareCardData> {
    const { width, height, max } = TILE_SIZE[card.layout];
    const wanted = card.tiles.slice(0, card.mystery ? max - 1 : max);
    const { width: fullWidth, height: fullHeight } = SHARE_IMAGE_SIZE;

    const [background, ...tiles] = await Promise.all([
        card.background ? loadImage(card.background, fullWidth, fullHeight) : null,
        ...wanted.map(async (tile): Promise<Tile | null> => {
            const src = await loadImage(tile.src, width, height);
            return src ? { ...tile, src } : null;
        }),
    ]);

    return { ...card, background: background ?? undefined, tiles: tiles.filter((tile) => tile !== null) };
}

/** Share card (og:image) of the page at /{path}. JPEG because WhatsApp drops heavy previews. */
export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
    const { path } = await params;
    let card: ShareCardData | null;
    try {
        card = await getShareCard(path);
    } catch {
        return new Response(null, { status: 503, headers: { "Cache-Control": "no-store" } });
    }
    if (!card) return new Response(null, { status: 404 });

    const [loaded, medium, bold] = await Promise.all([withLoadedImages(card), font("Medium"), font("Bold")]);
    const png = await new ImageResponse(<ShareCard card={loaded} />, {
        ...SHARE_IMAGE_SIZE,
        fonts: [
            { name: "Montserrat", data: medium, weight: 500 },
            { name: "Montserrat", data: bold, weight: 700 },
        ],
    }).arrayBuffer();
    const jpeg = await sharp(Buffer.from(png)).jpeg({ quality: 82, mozjpeg: true }).toBuffer();

    return new Response(new Uint8Array(jpeg), {
        headers: {
            "Content-Type": "image/jpeg",
            "Cache-Control": loaded.tiles.length === 0 ? CACHE_INCOMPLETE : path[0] === "u" ? CACHE_PROFILE : CACHE_COMPLETE,
        },
    });
}
