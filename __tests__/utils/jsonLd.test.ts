import { animeJsonLd, serializeJsonLd } from "@/utils/jsonLd";
import type { Anime } from "@/types/anime/Anime";

const anime = {
  id: 154587,
  malId: 52991,
  title: { romaji: "Sousou no Frieren", english: "Frieren: Beyond Journey's End" },
  description: "Una <b>elfa</b> maga<br>viaja.",
  startDate: { year: 2023, month: 9, day: 29 },
  endDate: { year: 2024, month: 3 },
  episodes: 28,
  coverImage: { extraLarge: "https://img/x.jpg" },
  genres: ["Adventure", "Drama"],
  synonyms: ["Frieren", "Sousou no Frieren"],
  studio: "Madhouse",
} as Anime;

describe("animeJsonLd", () => {
  it("arma un TVSeries con los datos del anime", () => {
    expect(animeJsonLd(anime, "https://anitrack.app/anime/a-154587")).toEqual({
      "@context": "https://schema.org",
      "@type": "TVSeries",
      name: "Sousou no Frieren",
      url: "https://anitrack.app/anime/a-154587",
      alternateName: ["Frieren: Beyond Journey's End", "Frieren"],
      description: "Una elfa maga viaja.",
      image: "https://img/x.jpg",
      genre: ["Adventure", "Drama"],
      numberOfEpisodes: 28,
      startDate: "2023-09-29",
      endDate: "2024-03",
      productionCompany: { "@type": "Organization", name: "Madhouse" },
      sameAs: ["https://myanimelist.net/anime/52991"],
    });
  });

  it("omite los campos vacios", () => {
    const data = animeJsonLd({ id: 1, malId: 0, title: null, genres: [], synonyms: [] } as Anime, "u");
    expect(data).toEqual({ "@context": "https://schema.org", "@type": "TVSeries", name: "Anime", url: "u" });
  });
});

describe("serializeJsonLd", () => {
  it("escapa < para que no se pueda cerrar el script", () => {
    expect(serializeJsonLd({ a: "</script><script>alert(1)</script>" })).not.toContain("</script>");
  });
});
