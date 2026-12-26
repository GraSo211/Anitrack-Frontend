/**
 * @jest-environment node
 */
import { GET } from "@/app/api/session/route";
import { cookies } from "next/headers";

jest.mock("next/headers", () => ({ cookies: jest.fn() }));
const mockedCookies = cookies as jest.Mock;

const withCookies = (values: Record<string, string>) =>
  mockedCookies.mockResolvedValue({ get: (name: string) => (values[name] ? { value: values[name] } : undefined) });

describe("GET /api/session", () => {
  it("dice authenticated true con cookie y no se cachea", async () => {
    withCookies({ access_token: "tok" });
    const response = await GET();
    expect(await response.json()).toEqual({ authenticated: true, renew: false });
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  });

  it("dice authenticated false sin cookie", async () => {
    withCookies({});
    expect(await (await GET()).json()).toEqual({ authenticated: false, renew: false });
  });

  it("pide renovar cuando falta la marca de sesion reciente", async () => {
    withCookies({ access_token: "tok", refresh_token: "ref" });
    expect(await (await GET()).json()).toEqual({ authenticated: true, renew: true });
  });

  it("no pide renovar una sesion reciente", async () => {
    withCookies({ access_token: "tok", refresh_token: "ref", session_fresh: "1" });
    expect(await (await GET()).json()).toEqual({ authenticated: true, renew: false });
  });
});
