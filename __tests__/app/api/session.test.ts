/**
 * @jest-environment node
 */
import { GET } from "@/app/api/session/route";
import { cookies } from "next/headers";

jest.mock("next/headers", () => ({ cookies: jest.fn() }));
const mockedCookies = cookies as jest.Mock;

const withToken = (token?: string) =>
  mockedCookies.mockResolvedValue({ get: (name: string) => (name === "access_token" && token ? { value: token } : undefined) });

describe("GET /api/session", () => {
  it("dice authenticated true con cookie y no se cachea", async () => {
    withToken("tok");
    const response = await GET();
    expect(await response.json()).toEqual({ authenticated: true });
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  });

  it("dice authenticated false sin cookie", async () => {
    withToken();
    expect(await (await GET()).json()).toEqual({ authenticated: false });
  });
});
