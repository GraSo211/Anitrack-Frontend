/** @jest-environment node */
import { getRecap, getRecapMedia } from "@/actions/user/recap";
import { GET } from "@/app/recap/[ano]/resumen/route";

const pending: (() => unknown)[] = [];
jest.mock("next/server", () => ({ after: (task: () => unknown) => pending.push(task) }));
jest.mock("@/actions/user/recap", () => ({ getRecap: jest.fn(), getRecapMedia: jest.fn() }));

const title = (id: number) => ({ id, title: `A${id}`, cover: `c${id}`, score: 9, episodes: 12, minutes: 300 });
const ask = (ano: string) => GET(new Request("https://x.test"), { params: Promise.resolve({ ano }) });

describe("resumen del recap", () => {
  beforeEach(() => {
    pending.length = 0;
    jest.clearAllMocks();
  });

  it("da lo que muestra el anuncio y despues prepara la musica", async () => {
    (getRecap as jest.Mock).mockResolvedValue({ recap: { animes: 3, episodes: 36, minutes: 900, genres: [], studio: null, topRated: [1, 2, 3].map(title), longest: title(2), scores: null, games: null } });
    const response = await ask("2026");
    expect(await response.json()).toEqual({ animes: 3, episodes: 36, minutes: 900, covers: ["c1", "c2", "c3"] });
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    expect(getRecapMedia).not.toHaveBeenCalled();
    await pending[0]();
    expect((getRecapMedia as jest.Mock).mock.calls[0][0].sort()).toEqual([1, 2, 3]);
  });

  it("sin recap o con el backend caido no devuelve datos", async () => {
    (getRecap as jest.Mock).mockResolvedValue({ recap: null });
    expect((await ask("2026")).status).toBe(404);
    expect((await ask("hola")).status).toBe(404);
    (getRecap as jest.Mock).mockRejectedValue(new Error("down"));
    expect((await ask("2026")).status).toBe(503);
  });
});
