import { getSiteUrl } from "@/utils/siteUrl";

const env = (vars: Record<string, string>) => vars as unknown as NodeJS.ProcessEnv;

describe("getSiteUrl", () => {
  it("usa NEXT_PUBLIC_SITE_URL sin barra final", () => {
    expect(getSiteUrl(env({ NEXT_PUBLIC_SITE_URL: "https://anitrack.app/" }))).toBe("https://anitrack.app");
  });

  it("cae al dominio de produccion de Vercel", () => {
    expect(getSiteUrl(env({ VERCEL_PROJECT_PRODUCTION_URL: "anitrack.vercel.app" }))).toBe("https://anitrack.vercel.app");
  });

  it("prioriza NEXT_PUBLIC_SITE_URL sobre Vercel", () => {
    expect(
      getSiteUrl(env({ NEXT_PUBLIC_SITE_URL: "https://anitrack.app", VERCEL_PROJECT_PRODUCTION_URL: "x.vercel.app" }))
    ).toBe("https://anitrack.app");
  });

  it("usa localhost si no hay nada configurado", () => {
    expect(getSiteUrl(env({}))).toBe("http://localhost:3000");
  });
});
