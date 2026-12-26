import { matchesTitle, sortList, type ListSort } from "@/utils/myList";
import type { EnrichedAnimeItem } from "@/actions/anime-list/getAnimeListEnriched";

const item = (title: string, extra: Partial<EnrichedAnimeItem> = {}): EnrichedAnimeItem => ({
  id: 1, title, mainPicture: { medium: "", large: "" }, status: "watching", score: 0, episodesWatched: 0,
  isRewatching: false, genres: [], season: "", seasonYear: null, animeStatus: "", episodes: 12, ...extra,
});
const order = (items: EnrichedAnimeItem[], sort: ListSort) => sortList(items, sort).map((i) => i.title);

describe("matchesTitle", () => {
  it("ignora mayusculas, tildes y espacios de los bordes", () => {
    expect(matchesTitle(item("Pokémon"), "  POKEMON ")).toBe(true);
    expect(matchesTitle(item("Bleach"), "naruto")).toBe(false);
  });
  it("encuentra por el titulo en ingles", () => {
    expect(matchesTitle(item("Shingeki no Kyojin", { titleEnglish: "Attack on Titan" }), "attack on titan")).toBe(true);
  });
  it("una busqueda vacia coincide con todo", () => {
    expect(matchesTitle(item("Bleach"), "  ")).toBe(true);
  });
});

describe("sortList", () => {
  it("por actualizacion pone lo mas nuevo primero y lo que no tiene fecha al final", () => {
    const items = [item("Sin fecha"), item("Vieja", { updatedAt: "2026-01-01T00:00:00+00:00" }), item("Nueva", { updatedAt: "2026-12-01T00:00:00+00:00" })];
    expect(order(items, "updated")).toEqual(["Nueva", "Vieja", "Sin fecha"]);
    expect(items[0].title).toBe("Sin fecha");
  });
  it("por titulo usa el orden del español", () => {
    expect(order([item("Zeta"), item("Ángel"), item("bleach")], "title")).toEqual(["Ángel", "bleach", "Zeta"]);
  });
  it("por puntaje deja al final los que no tienen y desempata por titulo", () => {
    expect(order([item("C"), item("B", { score: 8 }), item("A", { score: 8 }), item("D", { score: 10 })], "score")).toEqual(["D", "A", "B", "C"]);
  });
  it("por progreso compara porcentajes y deja al final los que no tienen total", () => {
    const items = [item("Sin total", { episodes: null, episodesWatched: 500 }), item("Mitad", { episodesWatched: 6 }), item("Casi", { episodes: 24, episodesWatched: 23 }), item("Cero")];
    expect(order(items, "progress")).toEqual(["Casi", "Mitad", "Cero", "Sin total"]);
  });
});
