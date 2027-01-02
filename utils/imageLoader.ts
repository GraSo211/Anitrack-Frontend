/**
 * next/image loader that never goes through Vercel's image optimization (its quota runs
 * out). Instead it picks the closest pre-sized variant the source CDN already serves, so
 * the srcset Next builds lets the browser download a small file for small slots.
 *
 * AniList covers: /cover/small/ (100px), /cover/medium/ (230px), /cover/large/ (460px).
 * Covers uploaded at low resolution have no /cover/large/ file: AniList then returns the
 * /medium/ URL as `extraLarge`, so /large/ is only requested when the source is /large/.
 * MyAnimeList:    1234t.jpg (42px), 1234.jpg (225px), 1234l.jpg (425px).
 * Anything else (banners, Cloudinary, YouTube, local files) is returned unchanged.
 */

const ANILIST_COVER = /^(https:\/\/s4\.anilist\.co\/file\/anilistcdn\/media\/anime\/cover\/)(small|medium|large)(\/.+)$/;
const MAL_IMAGE = /^(https:\/\/cdn\.myanimelist\.net\/images\/anime\/\d+\/\d+)[lt]?(\.(?:jpg|jpeg|png|webp))$/;

function anilistVariant(width: number, sourceSize: string) {
    if (width <= 100) return "small";
    if (width > 256 && sourceSize === "large") return "large";
    return "medium";
}

function malSuffix(width: number) {
    if (width <= 48) return "t";
    if (width <= 256) return "";
    return "l";
}

export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
    const anilist = src.match(ANILIST_COVER);
    if (anilist) return `${anilist[1]}${anilistVariant(width, anilist[2])}${anilist[3]}`;

    const mal = src.match(MAL_IMAGE);
    if (mal) return `${mal[1]}${malSuffix(width)}${mal[2]}`;

    return src;
}
