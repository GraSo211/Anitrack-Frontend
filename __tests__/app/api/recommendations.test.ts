/**
 * @jest-environment node
 */
import { GET } from "@/app/api/recommendations/route";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

jest.mock("next/headers", () => ({ cookies: jest.fn() }));

const withToken = (token?: string) =>
  (cookies as jest.Mock).mockResolvedValue({ get: () => (token ? { value: token } : undefined) });

describe("GET /api/recommendations", () => {
  const originalFetch = global.fetch;
  const fetchMock = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = fetchMock as unknown as typeof fetch;
    withToken("abc");
  });
  afterAll(() => {
    global.fetch = originalFetch;
  });

  it("pide 12 con la cookie y no se cachea", async () => {
    const data = { basedOn: 1, recommendations: [] };
    fetchMock.mockResolvedValue({ ok: true, status: 200, json: async () => data });

    const response = await GET();

    expect(await response.json()).toEqual(data);
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:8080/api/v1/recommendations?cant=12",
      expect.objectContaining({ headers: expect.objectContaining({ Cookie: "access_token=abc" }) }),
    );
  });

  it("responde 401 sin sesión, sin llamar al backend", async () => {
    withToken();

    const response = await GET();

    expect(response.status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    [401, 401],
    [500, 502],
  ])("ante un %i del backend responde %i sin redirigir", async (backend, expected) => {
    fetchMock.mockResolvedValue({ ok: false, status: backend });

    const response = await GET();

    expect(response.status).toBe(expected);
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    expect(redirect).not.toHaveBeenCalled();
  });
});
