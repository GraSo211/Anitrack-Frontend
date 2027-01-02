import imageLoader from "@/utils/imageLoader";

const cover = (size: string) => `https://s4.anilist.co/file/anilistcdn/media/anime/cover/${size}/bx154587-qQTzQnEJJ3oB.jpg`;
const mal = (suffix: string) => `https://cdn.myanimelist.net/images/anime/1015/138006${suffix}.jpg`;

describe("imageLoader", () => {
  it.each([
    [48, "small"],
    [96, "small"],
    [128, "medium"],
    [256, "medium"],
    [384, "large"],
    [1080, "large"],
  ])("AniList: para %ipx usa la variante %s", (width, size) => {
    expect(imageLoader({ src: cover("large"), width })).toBe(cover(size));
  });

  it("AniList: baja de extraLarge aunque el componente pida la grande", () => {
    expect(imageLoader({ src: cover("large"), width: 96 })).toBe(cover("small"));
  });

  it.each(["medium", "small"])("AniList: no pide la variante large si la fuente es %s, porque puede no existir", (size) => {
    expect(imageLoader({ src: cover(size), width: 48 })).toBe(cover("small"));
    expect(imageLoader({ src: cover(size), width: 640 })).toBe(cover("medium"));
  });

  it.each([
    [32, "t"],
    [128, ""],
    [384, "l"],
  ])("MyAnimeList: para %ipx usa el sufijo '%s'", (width, suffix) => {
    expect(imageLoader({ src: mal("l"), width })).toBe(mal(suffix));
  });

  it("deja igual banners, Cloudinary, YouTube y archivos locales", () => {
    for (const src of [
      "https://s4.anilist.co/file/anilistcdn/media/anime/banner/154587-ivXNJ23SM1xB.jpg",
      "https://res.cloudinary.com/demo/image/upload/hero.jpg",
      "https://i.ytimg.com/vi/abc/hqdefault.jpg",
      "/coverImagePlaceholder.png",
    ]) {
      expect(imageLoader({ src, width: 640 })).toBe(src);
    }
  });
});
