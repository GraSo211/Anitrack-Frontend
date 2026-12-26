/**
 * @jest-environment node
 */
import { forwardGameRequest } from "@/utils/games/gameApi";
import { cookies } from "next/headers";

jest.mock("next/headers", () => ({ cookies: jest.fn() }));

const set = jest.fn();
const withCookies = (values: Record<string, string>) =>
  (cookies as jest.Mock).mockResolvedValue({ get: (n: string) => (values[n] ? { value: values[n] } : undefined), set });
const fetchMock = jest.fn();
const sentHeaders = () => new Headers(fetchMock.mock.calls[0][1].headers);

beforeEach(() => {
  set.mockReset();
  fetchMock.mockReset().mockImplementation(async () => Response.json({ ok: true }));
  global.fetch = fetchMock;
});

describe("forwardGameRequest", () => {
  it("al empezar a jugar sin cookie crea un invitado y lo envía", async () => {
    withCookies({});
    const response = await forwardGameRequest("/anidle/play", { method: "POST" }, { createGuest: true });

    const [name, value, options] = set.mock.calls[0];
    expect(name).toBe("game_guest");
    expect(value).toMatch(/^[0-9a-f-]{36}$/);
    expect(options).toMatchObject({ httpOnly: true, sameSite: "lax", path: "/" });
    expect(sentHeaders().get("X-Guest-Id")).toBe(value);
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    expect(await response.json()).toEqual({ ok: true });
  });

  it("no cambia un invitado existente y reenvía la sesión", async () => {
    const guest = "3f0c1f3e-7a55-4d0e-9a0e-0d6a5f0e1234";
    withCookies({ game_guest: guest, access_token: "tok" });
    await forwardGameRequest("/anidle/play", { method: "POST" }, { createGuest: true });

    expect(set).not.toHaveBeenCalled();
    expect(sentHeaders().get("X-Guest-Id")).toBe(guest);
    expect(sentHeaders().get("Cookie")).toBe("access_token=tok");
  });

  it("solo mirar no crea invitados", async () => {
    withCookies({});
    await forwardGameRequest("/today");
    expect(set).not.toHaveBeenCalled();
    expect(sentHeaders().has("X-Guest-Id")).toBe(false);
  });

  it("ignora una cookie de invitado alterada", async () => {
    withCookies({ game_guest: "x\r\nCookie: otra" });
    await forwardGameRequest("/today");
    expect(sentHeaders().has("X-Guest-Id")).toBe(false);
  });

  it("conserva el estado y el mensaje de error del backend", async () => {
    withCookies({});
    fetchMock.mockResolvedValue(Response.json({ error: "Ya probaste ese anime" }, { status: 400 }));
    const response = await forwardGameRequest("/today");
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "Ya probaste ese anime" });
  });

  it("responde 502 si el backend está caído", async () => {
    withCookies({});
    fetchMock.mockRejectedValue(new Error("down"));
    expect((await forwardGameRequest("/today")).status).toBe(502);
  });
});
