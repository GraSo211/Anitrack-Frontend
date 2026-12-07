import { selectRankings, rankingLabel } from "@/utils/rankings";
import type { AnimeRanking } from "@/types/anime/AnimeExtras";

const r = (o: Partial<AnimeRanking>): AnimeRanking => ({ rank: 1, type: "RATED", format: "TV", year: null, season: null, allTime: false, ...o });

describe("rankings", () => {
  it("prioriza histórico, luego año, luego temporada, rank ascendente, máximo 3", () => {
    const out = selectRankings([r({ rank: 2, year: 2023, season: "FALL" }), r({ rank: 9, year: 2023 }), r({ rank: 5, allTime: true }), r({ rank: 1, allTime: true, type: "POPULAR" })]);
    expect(out.map((x) => x.rank)).toEqual([1, 5, 9]);
  });
  it("arma las etiquetas en español", () => {
    expect(rankingLabel(r({ rank: 1, allTime: true }))).toBe("#1 Mejor valorado · histórico");
    expect(rankingLabel(r({ rank: 4, type: "POPULAR", year: 2023 }))).toBe("#4 Más popular · 2023");
    expect(rankingLabel(r({ rank: 2, year: 2023, season: "FALL" }))).toBe("#2 Mejor valorado · otoño 2023");
    expect(rankingLabel(r({ rank: 3, allTime: true, format: "MOVIE" }))).toBe("#3 Mejor valorado (película) · histórico");
  });
  it("sin rankings devuelve []", () => expect(selectRankings(null)).toEqual([]));
});
