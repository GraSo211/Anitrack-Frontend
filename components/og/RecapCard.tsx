/* eslint-disable @next/next/no-img-element, jsx-a11y/alt-text -- drawn into an image by next/og, not HTML */
import type { RecapView, Recap } from "@/types/user/Recap";
import { hoursOf } from "@/utils/recapText";

export const RECAP_IMAGE_SIZE = { width: 1080, height: 1920 };

const GAP = 24;
const LARGE = { width: 624, height: 936 };
const SMALL = { width: 304, height: 456 };
const HALF = { width: 464, height: 696 };
const SOFT = "rgba(255,255,255,0.76)";

/** One large cover and two stacked beside it fill the width exactly, all at 2:3. */
export const recapCoverSizes = (count: number) => (count === 2 ? [HALF, HALF] : [LARGE, SMALL, SMALL].slice(0, count));

const number = (value: number) => value.toLocaleString("es-AR");

function Cover({ src, size }: { src: string; size: { width: number; height: number } }) {
    return <img src={src} {...size} style={{ borderRadius: 16 }} />;
}

/** Vertical image for stories, lit by the art of the best rated anime. Images must be already loaded data URIs. */
export default function RecapCard({ view, recap, covers, backdrop }: { view: RecapView; recap: Recap; covers: string[]; backdrop: string | null }) {
    const sizes = recapCoverSizes(covers.length);
    const hours = hoursOf(recap.minutes);
    const totals = [
        [number(recap.animes), recap.animes === 1 ? "anime" : "animes"],
        [number(recap.episodes), recap.episodes === 1 ? "episodio" : "episodios"],
        ...(hours > 0 ? [[number(hours), hours === 1 ? "hora" : "horas"]] : []),
    ];
    const facts = [
        recap.genres.length > 0 && ["Género", recap.genres[0].name],
        recap.studio && ["Estudio", recap.studio.name],
    ].filter(Boolean) as [string, string][];

    return (
        <div style={{ display: "flex", position: "relative", width: "100%", height: "100%", background: "#18181A", color: "#FFFFFF", fontFamily: "Montserrat" }}>
            {backdrop && <img src={backdrop} {...RECAP_IMAGE_SIZE} style={{ position: "absolute", top: 0, left: 0 }} />}
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", padding: "132px 64px 120px" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 34, fontWeight: 500 }}>
                        <div style={{ display: "flex" }}>{view.username}</div>
                        <div style={{ display: "flex", color: SOFT }}>anitrack.online</div>
                    </div>
                    <div style={{ display: "flex", fontSize: 108, fontWeight: 700, letterSpacing: -5, lineHeight: 1 }}>{`Mi ${view.year} en anime`}</div>
                </div>
                {covers.length > 0 && (
                    <div style={{ display: "flex", gap: GAP }}>
                        <Cover src={covers[0]} size={sizes[0]} />
                        {covers.length > 1 && (
                            <div style={{ display: "flex", flexDirection: "column", gap: GAP }}>
                                {covers.slice(1).map((src, index) => <Cover key={index} src={src} size={sizes[index + 1]} />)}
                            </div>
                        )}
                    </div>
                )}
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                    {totals.map(([value, label]) => (
                        <div key={label} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                            <div style={{ display: "flex", fontSize: 128, fontWeight: 700, letterSpacing: -6, lineHeight: 1 }}>{value}</div>
                            <div style={{ display: "flex", fontSize: 36, fontWeight: 500, color: SOFT }}>{label}</div>
                        </div>
                    ))}
                </div>
                <div style={{ display: "flex", gap: 48 }}>
                    {facts.map(([label, value]) => (
                        <div key={label} style={{ display: "flex", flexDirection: "column", width: 452, gap: 8 }}>
                            <div style={{ display: "flex", fontSize: 32, fontWeight: 500, color: SOFT }}>{label}</div>
                            <div style={{ display: "block", width: 452, fontSize: 48, fontWeight: 700, lineHeight: 1.2, lineClamp: 1 }}>{value}</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
