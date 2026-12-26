import { removeAnimeFromList } from "@/actions/anime-list/removeAnimeFromList";
import { cookies } from "next/headers";

const session = (token?: string) =>
  (cookies as jest.Mock).mockResolvedValue({ get: () => (token ? { value: token } : undefined) });

describe("removeAnimeFromList", () => {
  beforeEach(() => {
    global.fetch = jest.fn();
    session("tok");
  });

  it("borra el anime con la sesion del usuario", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({ ok: true, status: 204 });
    expect(await removeAnimeFromList(5)).toBe(true);
    expect(global.fetch).toHaveBeenCalledWith("http://localhost:8080/api/v1/animeList/5", {
      method: "DELETE",
      headers: { Cookie: "access_token=tok" },
    });
  });

  it("avisa si no se pudo borrar", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({ ok: false, status: 500 });
    expect(await removeAnimeFromList(5)).toBe(false);
  });

  it("sin sesion no pide nada", async () => {
    session();
    expect(await removeAnimeFromList(5)).toBe(false);
    expect(global.fetch).not.toHaveBeenCalled();
  });
});
