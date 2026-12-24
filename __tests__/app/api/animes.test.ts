/**
 * @jest-environment node
 */
import { GET as search } from "@/app/api/animes/search/route";
import { GET as similar } from "@/app/api/animes/[id]/similar/route";

const searchRequest = (query: string) => new Request(`http://localhost/api/animes/search${query}`);
const similarRequest = (id: string) =>
  similar(new Request(`http://localhost/api/animes/${id}/similar`), { params: Promise.resolve({ id }) });

describe("GET /api/animes", () => {
  const originalFetch = global.fetch;
  const fetchMock = jest.fn();

  beforeEach(() => {
    fetchMock.mockReset().mockResolvedValue({ ok: true, json: async () => [] });
    global.fetch = fetchMock as unknown as typeof fetch;
  });
  afterAll(() => {
    global.fetch = originalFetch;
  });

  it("busca sugerencias por nombre", async () => {
    const response = await search(searchRequest("?name=re+zero"));

    expect(await response.json()).toEqual([]);
    expect(fetchMock).toHaveBeenCalledWith("http://localhost:8080/api/v1/anime/filtered?cant=6&name=re+zero", { method: "GET" });
  });

  it("pide los similares", async () => {
    expect((await similarRequest("21")).status).toBe(200);
    expect(fetchMock).toHaveBeenCalledWith("http://localhost:8080/api/v1/anime/21/similar?cant=12", { method: "GET" });
  });

  it("rechaza parámetros inválidos sin llamar al backend", async () => {
    expect((await search(searchRequest("?name=%20"))).status).toBe(400);
    expect((await similarRequest("1.5")).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("responde 502 si falla el backend", async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 500 });

    expect((await search(searchRequest("?name=x"))).status).toBe(502);
    expect((await similarRequest("21")).status).toBe(502);
  });
});
