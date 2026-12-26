import { formatCountdown } from "@/utils/games/countdown";
import { shareResult } from "@/utils/games/shareResult";
import type { Play } from "@/types/games/Game";

describe("formatCountdown", () => {
  it("formatea y nunca muestra negativos", () => {
    expect(formatCountdown(5 * 3600_000 + 12 * 60_000 + 40_000)).toBe("05:12:40");
    expect(formatCountdown(0)).toBe("00:00:00");
    expect(formatCountdown(-5000)).toBe("00:00:00");
  });
});

describe("shareResult", () => {
  it("cuenta el resultado sin revelar títulos", () => {
    const play = {
      game: "anidle", day: "2026-12-25", score: 8000,
      summary: [{ position: 0, points: 8000, voided: false, view: null, solution: { anime: { id: 1, title: "Secreto", english: null, year: 2000 } } }],
    } as unknown as Play;
    const text = shareResult(play, "https://anitrack.online");
    expect(text).toContain("Anitrack · Anidle 25/12 · 8.000 pts");
    expect(text).toContain("https://anitrack.online/juegos/anidle");
    expect(text).not.toContain("Secreto");
  });
});
