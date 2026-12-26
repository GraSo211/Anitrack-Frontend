import robots from "@/app/robots";

describe("robots", () => {
  const original = process.env.NEXT_PUBLIC_SITE_URL;
  afterEach(() => {
    process.env.NEXT_PUBLIC_SITE_URL = original;
  });

  it("bloquea las rutas privadas y el catálogo filtrado, y apunta al sitemap", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://anitrack.app";
    const result = robots();
    expect(result.rules).toMatchObject({ disallow: ["/mi-lista", "/recomendaciones", "/perfil", "/recap", "/administrador", "/animes?"] });
    expect(result.sitemap).toBe("https://anitrack.app/sitemap.xml");
  });
});
