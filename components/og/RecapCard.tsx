/* eslint-disable @next/next/no-img-element, jsx-a11y/alt-text -- drawn into an image by next/og, not HTML */
import type { RecapView, Recap } from "@/types/user/Recap";
import { hoursOf } from "@/utils/recapText";

export const RECAP_IMAGE_SIZE = { width: 1080, height: 1920 };
export const RECAP_COVER_SIZE = { width: 296, height: 420 };

const number = (value: number) => value.toLocaleString("es-AR");

/** Vertical image for stories. `covers` must be already loaded data URIs. */
export default function RecapCard({ view, recap, covers }: { view: RecapView; recap: Recap; covers: string[] }) {
    const { width, height } = RECAP_COVER_SIZE;
    const hours = hoursOf(recap.minutes);
    const totals = [
        [number(recap.animes), recap.animes === 1 ? "anime" : "animes"],
        [number(recap.episodes), recap.episodes === 1 ? "episodio" : "episodios"],
        ...(hours > 0 ? [[number(hours), hours === 1 ? "hora" : "horas"]] : []),
    ];
    const facts = [
        recap.genres.length > 0 && ["Género", recap.genres[0].name],
        recap.studio && ["Estudio", recap.studio.name],
        recap.topRated.length > 0 && ["Mejor nota", recap.topRated[0].title],
    ].filter(Boolean) as [string, string][];

    return (
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", padding: "150px 72px 140px", background: "#2563FF", color: "#FFFFFF", fontFamily: "Montserrat" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                <div style={{ display: "flex", fontSize: 38, fontWeight: 500 }}>{view.username}</div>
                <div style={{ display: "flex", flexDirection: "column", fontSize: 132, fontWeight: 700, letterSpacing: -5, lineHeight: 0.95 }}>
                    <div style={{ display: "flex" }}>{`Mi ${view.year}`}</div>
                    <div style={{ display: "flex" }}>en anime</div>
                </div>
            </div>
            {covers.length > 0 && (
                <div style={{ display: "flex", gap: 24 }}>
                    {covers.map((src, index) => (
                        <img key={index} src={src} width={width} height={height} style={{ borderRadius: 20 }} />
                    ))}
                </div>
            )}
            <div style={{ display: "flex", justifyContent: "space-between" }}>
                {totals.map(([value, label]) => (
                    <div key={label} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        <div style={{ display: "flex", fontSize: 108, fontWeight: 700, letterSpacing: -4, lineHeight: 1 }}>{value}</div>
                        <div style={{ display: "flex", fontSize: 36, fontWeight: 500 }}>{label}</div>
                    </div>
                ))}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
                {facts.map(([label, value]) => (
                    <div key={label} style={{ display: "flex", alignItems: "baseline", gap: 24 }}>
                        <div style={{ display: "flex", width: 230, fontSize: 34, fontWeight: 500 }}>{label}</div>
                        <div style={{ display: "block", width: 680, fontSize: 44, fontWeight: 700, lineHeight: 1.15, lineClamp: 1 }}>{value}</div>
                    </div>
                ))}
            </div>
            <div style={{ display: "flex", fontSize: 38, fontWeight: 700 }}>anitrack.online</div>
        </div>
    );
}
