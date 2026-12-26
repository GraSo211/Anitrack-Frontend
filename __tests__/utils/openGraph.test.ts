import { openGraph } from "@/utils/openGraph";

describe("openGraph", () => {
  it("repite los campos comunes y usa la tarjeta de la propia pagina", () => {
    expect(openGraph({ url: "/animes", title: "T", description: "D" })).toMatchObject({
      type: "website",
      locale: "es_419",
      siteName: "Anitrack",
      url: "/animes",
      images: [expect.objectContaining({ url: "/og/animes", alt: "T" })],
    });
  });

  it("la home usa la tarjeta de inicio", () => {
    expect(openGraph({ url: "/", title: "T", description: "D" }).images).toEqual([expect.objectContaining({ url: "/og/inicio" })]);
  });
});
