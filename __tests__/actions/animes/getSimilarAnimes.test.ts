import { getSimilarAnimes } from "@/actions/animes/getSimilarAnimes";

describe("getSimilarAnimes", () => {
  const originalFetch = global.fetch;
  afterAll(() => {
    global.fetch = originalFetch;
  });

  it("pide los similares sin cookie y devuelve null si no existe", async () => {
    const fetchMock = jest.fn().mockResolvedValueOnce({ ok: true, json: async () => [] }).mockResolvedValueOnce({ ok: false, status: 404 });
    global.fetch = fetchMock as unknown as typeof fetch;

    await expect(getSimilarAnimes(21, 12)).resolves.toEqual([]);
    expect(fetchMock).toHaveBeenCalledWith("http://localhost:8080/api/v1/anime/21/similar?cant=12", { method: "GET" });
    await expect(getSimilarAnimes(22, 12)).resolves.toBeNull();
  });
});
