import { modifyAnimeToList } from "@/actions/anime-list/modifyAnimeToList";
import { cookies } from "next/headers";

describe("modifyAnimeToList", () => {
  beforeEach(() => {
    global.fetch = jest.fn();
    (cookies as jest.Mock).mockResolvedValue({ get: () => ({ value: "tok" }) });
  });

  it("manda solo los campos que cambiaron", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({ ok: true, json: async () => ({ score: 9 }) });
    expect(await modifyAnimeToList(5, { score: 9 })).toEqual({ score: 9 });
    const [url, init] = (global.fetch as jest.Mock).mock.calls[0];
    expect(url).toBe("http://localhost:8080/api/v1/animeList/5/update");
    expect(JSON.parse(init.body)).toEqual({ score: 9 });
  });

  it("devuelve null si el backend rechaza el cambio", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({ ok: false, status: 500 });
    expect(await modifyAnimeToList(5, { score: 9 })).toBeNull();
  });
});
