import { cookies } from "next/headers";
import { getRecapMedia } from "@/actions/user/recap";

describe("getRecapMedia", () => {
  beforeEach(() => {
    process.env.BACKEND_URL = "https://back.test";
    (cookies as jest.Mock).mockResolvedValue({ get: () => ({ value: "t" }) });
  });
  const batch = { ok: true, json: async () => [{ id: 100, malId: 1, bannerImage: "b.jpg" }, { id: 200, malId: 2, bannerImage: null }] };

  it("junta ilustraciones y openings por id de MyAnimeList", async () => {
    global.fetch = jest.fn().mockResolvedValueOnce(batch)
      .mockResolvedValueOnce({ ok: true, json: async () => [{ anilistId: 200, song: "S", artist: null, token: "x" }] }) as jest.Mock;
    expect(await getRecapMedia([1, 2])).toEqual({ banners: { 1: "b.jpg" }, tracks: { 2: { song: "S", artist: null, token: "x" } } });
    expect((fetch as jest.Mock).mock.calls.map(([url]) => url)).toEqual([
      "https://back.test/api/v1/anime/batch?ids=1&ids=2", "https://back.test/api/v1/recap/music?ids=100&ids=200",
    ]);
  });

  it("sin musica quedan las ilustraciones, y sin nada no falla", async () => {
    global.fetch = jest.fn().mockResolvedValueOnce(batch).mockResolvedValueOnce({ ok: false, status: 503 }) as jest.Mock;
    expect(await getRecapMedia([1, 2])).toEqual({ banners: { 1: "b.jpg" }, tracks: {} });
    global.fetch = jest.fn().mockRejectedValue(new Error("down")) as jest.Mock;
    expect(await getRecapMedia([1])).toEqual({ banners: {}, tracks: {} });
  });
});
