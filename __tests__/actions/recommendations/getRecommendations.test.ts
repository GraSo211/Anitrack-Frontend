import { redirect } from "next/navigation";
import { getRecommendations } from "@/actions/recommendations/getRecommendations";

describe("getRecommendations", () => {
  const originalFetch = global.fetch;
  const fetchMock = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = fetchMock as unknown as typeof fetch;
  });
  afterAll(() => {
    global.fetch = originalFetch;
  });

  it("pide al backend con la cantidad y la cookie", async () => {
    const data = { basedOn: 2, recommendations: [] };
    fetchMock.mockResolvedValue({ ok: true, status: 200, json: async () => data });

    await expect(getRecommendations("abc", 30)).resolves.toEqual(data);
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:8080/api/v1/recommendations?cant=30",
      expect.objectContaining({ headers: expect.objectContaining({ Cookie: "access_token=abc" }) }),
    );
  });

  it("redirige al login en 401", async () => {
    const signal = new Error("NEXT_REDIRECT");
    (redirect as unknown as jest.Mock).mockImplementationOnce(() => {
      throw signal;
    });
    fetchMock.mockResolvedValue({ ok: false, status: 401 });

    await expect(getRecommendations("abc", 30)).rejects.toBe(signal);
    expect(redirect).toHaveBeenCalledWith("/iniciar-sesion");
  });

  it.each([
    ["respuesta de error", () => fetchMock.mockResolvedValue({ ok: false, status: 500 })],
    ["fallo de red", () => fetchMock.mockRejectedValue(new Error("network"))],
  ])("devuelve null ante %s", async (_, arrange) => {
    arrange();
    await expect(getRecommendations("abc", 30)).resolves.toBeNull();
  });
});
