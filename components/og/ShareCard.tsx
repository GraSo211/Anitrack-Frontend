/* eslint-disable @next/next/no-img-element, jsx-a11y/alt-text -- drawn into an image by next/og, not HTML */
import type { ShareCardData, Tile } from "@/utils/og/cards";

const ACCENT = "#2563FF";
const BG = "#111112";

/** Pixel size each layout draws its tiles at; images are cropped to it beforehand. */
export const TILE_SIZE: Record<ShareCardData["layout"], { width: number; height: number; max: number }> = {
    covers: { width: 172, height: 245, max: 9 },
    people: { width: 236, height: 267, max: 4 },
    scenes: { width: 520, height: 174, max: 3 },
    cover: { width: 370, height: 526, max: 1 },
};

/** Shorter titles go bigger, as long as their longest word still fits the text column. */
function titleSize(title: string) {
    const longestWord = Math.max(...title.split(/\s+/).map((word) => word.length));
    if (title.length <= 24 && longestWord <= 11) return 76;
    if (title.length <= 45 && longestWord <= 13) return 62;
    return 48;
}

function Picture({ tile, layout }: { tile: Tile; layout: ShareCardData["layout"] }) {
    const { width, height } = TILE_SIZE[layout];
    return (
        <div style={{ display: "flex", position: "relative", width, height, borderRadius: 16, overflow: "hidden" }}>
            <img src={tile.src} width={width} height={height} />
            {tile.label && (
                <div
                    style={{
                        display: "flex",
                        position: "absolute",
                        left: 0,
                        bottom: 0,
                        width,
                        padding: "36px 14px 12px",
                        backgroundImage: "linear-gradient(to top, rgba(0,0,0,0.88), rgba(0,0,0,0))",
                    }}
                >
                    <div style={{ display: "block", width: width - 28, fontSize: 20, fontWeight: 700, lineClamp: 1 }}>{tile.label}</div>
                </div>
            )}
        </div>
    );
}

function Mystery({ layout }: { layout: ShareCardData["layout"] }) {
    const { width, height } = TILE_SIZE[layout];
    return (
        <div
            style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width,
                height,
                borderRadius: 16,
                background: ACCENT,
                fontSize: 140,
                fontWeight: 700,
            }}
        >
            ?
        </div>
    );
}

function Art({ card }: { card: ShareCardData }) {
    const { layout, tiles, mystery } = card;

    if (layout === "covers") {
        return (
            <div style={{ display: "flex", gap: 16, position: "absolute", right: 24, top: 0 }}>
                {[0, 1, 2].map((column) => (
                    <div key={column} style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: [-130, -40, -180][column] }}>
                        {tiles.filter((_, i) => i % 3 === column).map((tile, i) => <Picture key={i} tile={tile} layout={layout} />)}
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div
            style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 16,
                position: "absolute",
                right: 56,
                top: layout === "scenes" ? 38 : layout === "cover" ? 52 : 40,
                width: layout === "people" ? 488 : TILE_SIZE[layout].width,
            }}
        >
            {tiles.map((tile, i) => <Picture key={i} tile={tile} layout={layout} />)}
            {mystery && <Mystery layout={layout} />}
        </div>
    );
}

/** `card` must carry already loaded images (data URIs), see app/og/[...path]/route.tsx. */
export default function ShareCard({ card }: { card: ShareCardData }) {
    return (
        <div style={{ display: "flex", position: "relative", width: "100%", height: "100%", overflow: "hidden", background: BG, color: "#EDEDED", fontFamily: "Montserrat" }}>
            {card.background && <img src={card.background} width={1200} height={630} style={{ position: "absolute", top: 0, left: 0 }} />}
            {card.background && (
                <div
                    style={{
                        display: "flex",
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: 1200,
                        height: 630,
                        backgroundImage: "linear-gradient(to right, rgba(17,17,18,0.95) 35%, rgba(17,17,18,0.6))",
                    }}
                />
            )}
            <Art card={card} />
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 600, padding: "56px 0 56px 64px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 52, height: 52, borderRadius: 13, background: ACCENT, fontSize: 32, fontWeight: 700, color: "#FFFFFF" }}>
                        A
                    </div>
                    <div style={{ display: "flex", fontSize: 30, fontWeight: 700 }}>anitrack</div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                    <div style={{ display: "block", fontSize: titleSize(card.title), fontWeight: 700, letterSpacing: -1.5, lineHeight: 1.08, lineClamp: 5 }}>
                        {card.title}
                    </div>
                    {card.subtitle && (
                        <div style={{ display: "block", fontSize: 28, fontWeight: 500, color: "#B8B8BE", lineHeight: 1.35, lineClamp: 3 }}>{card.subtitle}</div>
                    )}
                </div>
            </div>
        </div>
    );
}
