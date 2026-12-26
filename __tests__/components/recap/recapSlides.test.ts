import { buildSlides } from "@/components/recap/recapSlides";
import type { Recap, RecapTitle, RecapView } from "@/types/user/Recap";

const title = (id: number): RecapTitle => ({ id, title: `A${id}`, cover: null, score: 9, episodes: 12, minutes: 300 });
const recap: Recap = {
  animes: 5, episodes: 60, minutes: 1500, genres: [{ name: "Drama", count: 3 }],
  studio: { name: "MAPPA", count: 2, animes: [title(3), title(4)] },
  topRated: [1, 2, 3, 4, 5].map(title), longest: title(6), scores: null, games: null,
};
const view = { year: 2026, username: "Graso", options: [], recap } as RecapView;

describe("buildSlides", () => {
  it("no repite anime en tarjetas seguidas", () => {
    const ids = buildSlides(view, recap).map(({ anime }) => anime?.id);
    expect(ids).toEqual([2, 4, 5, 3, 1, 6]);
  });

  it("funciona sin ningun anime para mostrar", () => {
    const slides = buildSlides(view, { ...recap, genres: [], studio: null, topRated: [], longest: null });
    expect(slides.map(({ anime }) => anime)).toEqual([null, null]);
  });
});
