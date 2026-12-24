import { getAnimesByName } from "@/actions/animes/getAnimesByName";

describe("getAnimesByName", () => {
  const originalFetch = global.fetch;
  afterAll(() => {
    global.fetch = originalFetch;
  });

  it("codifica el nombre", async () => {
    const fetchMock = jest.fn().mockResolvedValue({ ok: true, json: async () => [] });
    global.fetch = fetchMock as unknown as typeof fetch;

    await getAnimesByName(6, "Spice & Wolf #2");

    const url = new URL(fetchMock.mock.calls[0][0]);
    expect(url.searchParams.get("name")).toBe("Spice & Wolf #2");
    expect(url.searchParams.get("cant")).toBe("6");
  });
});
