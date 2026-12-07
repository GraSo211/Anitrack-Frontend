import { animeFiltersToQuery, EMPTY_FILTERS, parseAnimeFilters } from "@/utils/animeFilters";

describe("parseAnimeFilters", () => {
  it("lee listas, valores simples y normaliza mayusculas", () => {
    expect(
      parseAnimeFilters({ genre: ["Action", "Drama", "Action"], tag: "Isekai", season: "fall", year: "2024", status: "releasing" })
    ).toEqual({ genre: ["Action", "Drama"], tag: ["Isekai"], season: "FALL", year: "2024", status: "RELEASING" });
  });

  it("descarta un año invalido y devuelve filtros vacios sin params", () => {
    expect(parseAnimeFilters({ year: "abc" }).year).toBe("");
    expect(parseAnimeFilters({})).toEqual(EMPTY_FILTERS);
  });
});

describe("animeFiltersToQuery", () => {
  it("es la inversa de parseAnimeFilters", () => {
    const filters = { genre: ["Action", "Slice of Life"], tag: [], season: "WINTER", year: "2023", status: "" };
    const query = animeFiltersToQuery(filters);
    expect(query).toBe("genre=Action&genre=Slice+of+Life&season=WINTER&year=2023");
    const params = new URLSearchParams(query);
    expect(parseAnimeFilters({ genre: params.getAll("genre"), season: params.get("season") ?? undefined, year: params.get("year") ?? undefined })).toEqual(filters);
  });

  it("devuelve vacio sin filtros", () => {
    expect(animeFiltersToQuery(EMPTY_FILTERS)).toBe("");
  });
});
