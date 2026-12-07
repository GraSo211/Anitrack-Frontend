/**
 * @jest-environment node
 */
import { getAnimeById } from "@/actions/anime/getAnimeById";
import { getAnimeByMalId } from "@/actions/anime/getAnimeByMalId";

const respond = (status: number, body: unknown = {}) =>
  jest.fn().mockResolvedValue({ status, ok: status >= 200 && status < 300, json: async () => body });

describe.each([
  ["getAnimeById", getAnimeById],
  ["getAnimeByMalId", getAnimeByMalId],
])("%s", (_, fetchAnime) => {
  const originalFetch = global.fetch;
  beforeAll(() => {
    process.env.BACKEND_URL = "http://backend";
    jest.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    global.fetch = originalFetch;
  });

  it("devuelve el anime", async () => {
    global.fetch = respond(200, { id: 1 }) as unknown as typeof fetch;
    await expect(fetchAnime(1)).resolves.toEqual({ id: 1 });
  });

  it("devuelve null solo cuando el backend responde 404", async () => {
    global.fetch = respond(404) as unknown as typeof fetch;
    await expect(fetchAnime(1)).resolves.toBeNull();
  });

  it("lanza ante otros errores para no cachear un 404 falso", async () => {
    global.fetch = respond(503) as unknown as typeof fetch;
    await expect(fetchAnime(1)).rejects.toThrow("503");
    global.fetch = jest.fn().mockRejectedValue(new Error("ECONNREFUSED")) as unknown as typeof fetch;
    await expect(fetchAnime(1)).rejects.toThrow("ECONNREFUSED");
  });
});
