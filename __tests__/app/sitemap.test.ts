import sitemap from "@/app/sitemap";
import { getReleasingAnimes } from "@/actions/animes/getReleasingAnimes";
import { getFilteredAnimes } from "@/actions/animes/getFilteredAnimes";

jest.mock("@/actions/animes/getReleasingAnimes", () => ({ getReleasingAnimes: jest.fn() }));
jest.mock("@/actions/animes/getFilteredAnimes", () => ({ getFilteredAnimes: jest.fn() }));

const mockedReleasing = getReleasingAnimes as jest.Mock;
const mockedFiltered = getFilteredAnimes as jest.Mock;

describe("sitemap", () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://anitrack.app";
  });

  it("incluye las paginas fijas y cada anime una sola vez con su id de AniList", async () => {
    mockedReleasing.mockResolvedValue([{ id: 1 }, { id: 2 }]);
    mockedFiltered.mockResolvedValue([{ id: 2 }, { id: 3 }]);

    const urls = (await sitemap()).map((entry) => entry.url);

    expect(urls).toEqual([
      "https://anitrack.app/",
      "https://anitrack.app/en-emision",
      "https://anitrack.app/animes",
      "https://anitrack.app/juegos",
      "https://anitrack.app/terminos",
      "https://anitrack.app/privacidad",
      "https://anitrack.app/anime/a-1",
      "https://anitrack.app/anime/a-2",
      "https://anitrack.app/anime/a-3",
    ]);
  });

  it("sigue devolviendo las paginas fijas si el backend falla", async () => {
    mockedReleasing.mockRejectedValue(new Error("down"));
    mockedFiltered.mockResolvedValue(null);

    expect(await sitemap()).toHaveLength(6);
  });
});
