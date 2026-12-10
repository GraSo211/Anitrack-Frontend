import { ImageResponse } from "next/og";

export const alt = "Anitrack - Tu rastreador de anime";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const ACCENT = "#2563FF";
const FEATURES = ["Calendario semanal", "Tu lista", "Estrenos"];
const DAYS = ["L", "M", "X", "J", "V", "S", "D"];
const BARS = [3, 5, 2, 6, 4, 7, 5];

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#111112",
          padding: "72px 80px",
          color: "#EDEDED",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 64,
              height: 64,
              borderRadius: 16,
              background: ACCENT,
              fontSize: 40,
              fontWeight: 700,
              color: "#FFFFFF",
            }}
          >
            A
          </div>
          <div style={{ display: "flex", fontSize: 32, fontWeight: 600, color: "#A1A1A6" }}>anitrack</div>
        </div>

        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
            <div style={{ display: "flex", fontSize: 132, fontWeight: 700, letterSpacing: -4, lineHeight: 1 }}>
              Anitrack
            </div>
            <div style={{ display: "flex", fontSize: 44, color: "#A1A1A6", maxWidth: 640, lineHeight: 1.2 }}>
              Tu rastreador de anime
            </div>
            <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
              {FEATURES.map((label) => (
                <div
                  key={label}
                  style={{
                    display: "flex",
                    padding: "10px 20px",
                    borderRadius: 999,
                    background: "rgba(37, 99, 255, 0.14)",
                    border: "1px solid rgba(122, 157, 255, 0.35)",
                    color: "#7A9DFF",
                    fontSize: 24,
                  }}
                >
                  {label}
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: 12,
              padding: "24px 24px 16px",
              borderRadius: 24,
              background: "#18181A",
              border: "1px solid #2A2A2E",
            }}
          >
            {DAYS.map((day, i) => (
              <div key={day} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
                <div
                  style={{
                    display: "flex",
                    width: 24,
                    height: BARS[i] * 22,
                    borderRadius: 8,
                    background: i === 3 ? ACCENT : "#343439",
                  }}
                />
                <div style={{ display: "flex", fontSize: 20, color: i === 3 ? "#7A9DFF" : "#77777D" }}>{day}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    size
  );
}
