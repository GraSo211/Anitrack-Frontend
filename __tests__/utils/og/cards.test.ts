import { existsSync } from "node:fs";
import { getAnimeByAnyId } from "@/actions/anime/getAnimeByAnyId";
import { getAnimeCharacters } from "@/actions/anime/getAnimeCharacters";
import { getFilteredAnimes } from "@/actions/animes/getFilteredAnimes";
import { getPublicProfile } from "@/actions/user/getPublicProfile";
import { FIXED_CARDS, getShareCard } from "@/utils/og/cards";

jest.mock("@/actions/anime/getAnimeByAnyId", () => ({ getAnimeByAnyId: jest.fn() }));
jest.mock("@/actions/anime/getAnimeCharacters", () => ({ getAnimeCharacters: jest.fn() }));
jest.mock("@/actions/anime/getAnimeStaff", () => ({ getAnimeStaff: jest.fn() }));
jest.mock("@/actions/animes/getFilteredAnimes", () => ({ getFilteredAnimes: jest.fn() }));
jest.mock("@/actions/animes/getReleasingAnimes", () => ({ getReleasingAnimes: jest.fn() }));
jest.mock("@/actions/user/getPublicProfile", () => ({ getPublicProfile: jest.fn() }));

const anime = { id: 1, title: { romaji: "Frieren" }, genres: ["Drama"], episodes: 28, seasonYear: 2023, bannerImage: "b.jpg", coverImage: { extraLarge: "c.jpg" } };

describe("getShareCard", () => {
  it("cada tarjeta fija corresponde a una pagina y tiene titulo propio", () => {
    const keys = Object.keys(FIXED_CARDS);
    for (const key of keys) {
      expect(existsSync(`app/${key === "inicio" ? "" : `${key}/`}page.tsx`)).toBe(true);
    }
    expect(new Set(keys.map((key) => FIXED_CARDS[key].title)).size).toBe(keys.length);
  });

  it("si el backend falla la tarjeta sale sin arte", async () => {
    (getFilteredAnimes as jest.Mock).mockResolvedValue(null);
    expect(await getShareCard(["juegos"])).toMatchObject({ title: "Juegos de anime diarios", tiles: [] });
  });

  it("el mural se completa desde el principio si la lista popular es corta", async () => {
    (getFilteredAnimes as jest.Mock).mockResolvedValue([1, 2, 3].map((id) => ({ id, coverImage: { large: `${id}.jpg` } })));
    expect((await getShareCard(["mi-lista"]))?.tiles.map(({ src }) => src)).toEqual(["2.jpg", "3.jpg", "1.jpg"]);
  });

  it("escena toma los banners de las fichas, porque la lista no los trae, y tolera que una falle", async () => {
    (getFilteredAnimes as jest.Mock).mockResolvedValue([{ id: 1 }, { id: 2 }, { id: 3 }]);
    (getAnimeByAnyId as jest.Mock).mockImplementation(async (id: string) => {
      if (id === "a-2") throw new Error("down");
      return { bannerImage: `${id}.jpg` };
    });
    expect((await getShareCard(["juegos", "escena"]))?.tiles).toEqual([{ src: "a-1.jpg" }, { src: "a-3.jpg" }]);
  });

  it("la ficha usa portada y banner del anime", async () => {
    (getAnimeByAnyId as jest.Mock).mockResolvedValue(anime);
    expect(await getShareCard(["anime", "a-1"])).toEqual({
      title: "Frieren", subtitle: "2023 · 28 episodios · Drama", layout: "cover", tiles: [{ src: "c.jpg" }], background: "b.jpg",
    });
  });

  it("personajes usa las caras e ignora a quienes no tienen foto", async () => {
    (getAnimeByAnyId as jest.Mock).mockResolvedValue(anime);
    (getAnimeCharacters as jest.Mock).mockResolvedValue({ items: [
      { name: "Fern", image: "fern.jpg" },
      { name: "X", image: "https://s4.anilist.co/file/anilistcdn/character/large/default.jpg" },
      { name: "Y", image: null },
    ] });
    expect(await getShareCard(["anime", "a-1", "personajes", "2"])).toMatchObject({
      title: "Personajes de Frieren", layout: "people", tiles: [{ src: "fern.jpg", label: "Fern" }],
    });
  });

  it("el recap tiene una tarjeta sin datos de nadie", async () => {
    (getFilteredAnimes as jest.Mock).mockResolvedValue([]);
    expect(await getShareCard(["recap", "2026"])).toMatchObject({ title: "Tu 2026 en anime", layout: "covers" });
    expect(await getShareCard(["recap", "x"])).toBeNull();
  });

  it("devuelve null si la pagina no existe", async () => {
    expect(await getShareCard(["nada"])).toBeNull();
    expect(await getShareCard(["constructor"])).toBeNull();
    (getAnimeByAnyId as jest.Mock).mockResolvedValue(null);
    expect(await getShareCard(["anime", "a-9"])).toBeNull();
  });

  it("la tarjeta de un perfil lleva sus numeros y favoritos", async () => {
    (getPublicProfile as jest.Mock).mockResolvedValue({
      username: "Graso", picture: "p.jpg", games: null,
      list: { statistics: { numCompleted: 1500, episodesWatched: 9000, meanScore: 7.8 }, favorites: [{ cover: "f.jpg" }], topRated: [{ cover: "a.jpg" }, { cover: null }], watching: [{ cover: "a.jpg" }, { cover: "b.jpg" }] },
    });
    expect(await getShareCard(["u", "Graso"])).toEqual({
      title: "Graso", subtitle: "1.500 completados · 9.000 episodios · nota media 7,8", layout: "people", tiles: [{ src: "f.jpg" }, { src: "a.jpg" }, { src: "b.jpg" }],
    });
  });

  it("un perfil que no se comparte no tiene tarjeta", async () => {
    (getPublicProfile as jest.Mock).mockResolvedValue(null);
    expect(await getShareCard(["u", "Graso"])).toBeNull();
    expect(await getShareCard(["u"])).toBeNull();
    expect(await getShareCard(["u", "Graso", "otra"])).toBeNull();
  });
});
