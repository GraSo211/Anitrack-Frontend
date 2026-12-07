import { openGraph } from "@/utils/openGraph";

describe("openGraph", () => {
  it("repite los campos comunes y usa la imagen por defecto", () => {
    expect(openGraph({ url: "/animes", title: "T", description: "D" })).toMatchObject({
      type: "website",
      locale: "es_419",
      siteName: "Anitrack",
      url: "/animes",
      images: [expect.objectContaining({ url: "/opengraph-image" })],
    });
  });

  it("respeta la imagen propia de la pagina", () => {
    expect(openGraph({ url: "/anime/a-1", title: "T", description: "D", images: [{ url: "x.jpg" }] }).images).toEqual([{ url: "x.jpg" }]);
  });
});
