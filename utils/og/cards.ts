import { getAnimeByAnyId } from "@/actions/anime/getAnimeByAnyId";
import { getAnimeCharacters } from "@/actions/anime/getAnimeCharacters";
import { getAnimeStaff } from "@/actions/anime/getAnimeStaff";
import { getFilteredAnimes } from "@/actions/animes/getFilteredAnimes";
import { getReleasingAnimes } from "@/actions/animes/getReleasingAnimes";
import { getPublicProfile } from "@/actions/user/getPublicProfile";
import type { Anime, AnimeCard } from "@/types/anime/Anime";
import { parseRecapYear } from "@/utils/recapSeason";

export type Tile = { src: string; label?: string };

export type ShareCardData = {
    title: string;
    subtitle: string;
    /** covers: staggered wall; people: 2x2 portraits; scenes: wide strips; cover: one big poster. */
    layout: "covers" | "people" | "scenes" | "cover";
    tiles: Tile[];
    /** Replaces the last tile with a "?" (guessing games). */
    mystery?: boolean;
    background?: string;
};

type FixedCard = Omit<ShareCardData, "tiles"> & { art: () => Promise<Tile[]> };

const POPULAR_COUNT = 40;
const WALL_SIZE = 9;

const coverOf = (anime: { coverImage?: { extraLarge?: string | null; large?: string | null } | null }) =>
    anime.coverImage?.extraLarge || anime.coverImage?.large || undefined;

const toTiles = (sources: (string | null | undefined)[]): Tile[] =>
    sources.filter((src): src is string => Boolean(src)).map((src) => ({ src }));

const popular = async (): Promise<AnimeCard[]> => (await getFilteredAnimes({ cant: POPULAR_COUNT })) ?? [];

/** Each page starts at a different point of the popular list so their walls don't look alike. */
const popularCovers = (offset: number) => async () => {
    const covers = toTiles((await popular()).map(coverOf));
    const start = covers.length > 0 ? offset % covers.length : 0;
    return [...covers.slice(start), ...covers.slice(0, start)].slice(0, WALL_SIZE);
};

const airingCovers = async () => toTiles(((await getReleasingAnimes()) ?? []).map(coverOf)).slice(0, WALL_SIZE);

/**
 * Banners of popular anime, read from each detail because the list doesn't include them.
 * Never today's challenge: the preview would give the answer away.
 */
const popularScenes = async () => {
    const animes = (await popular()).slice(0, 4);
    const details = await Promise.all(animes.map(({ id }) => getAnimeByAnyId(`a-${id}`).catch(() => null)));
    return toTiles(details.map((anime) => anime?.bannerImage));
};

const popularFaces = async () => {
    const animes = (await popular()).slice(0, 4);
    const casts = await Promise.all(animes.map(({ id }) => getAnimeCharacters(id, 1).catch(() => null)));
    return casts.flatMap((cast) => peopleTiles(cast?.items ?? []).slice(0, 1)).map(({ src }) => ({ src }));
};

export const FIXED_CARDS: Record<string, FixedCard> = {
    inicio: { title: "Tu rastreador de anime", subtitle: "Seguí lo que ves, descubrí estrenos y armá tu lista.", layout: "covers", art: popularCovers(0) },
    animes: { title: "Catálogo de animes", subtitle: "Filtrá por género, temporada, año y estado.", layout: "covers", art: popularCovers(9) },
    "en-emision": { title: "Animes en emisión", subtitle: "Qué episodio sale cada día de la semana.", layout: "covers", art: airingCovers },
    juegos: { title: "Juegos de anime diarios", subtitle: "Cuatro juegos, un reto nuevo por día y un ranking para cada uno.", layout: "people", mystery: true, art: popularCovers(0) },
    "juegos/escena": { title: "Adiviná el anime por la escena", subtitle: "Cinco capturas por día, de fácil a difícil.", layout: "scenes", mystery: true, art: popularScenes },
    "juegos/personajes": { title: "Adiviná el personaje de anime", subtitle: "Cuatro rondas por día: quién es y de qué serie viene.", layout: "people", mystery: true, art: popularFaces },
    "juegos/openings": { title: "Adiviná el anime por su opening", subtitle: "Cinco openings por día. ¿Cuántos segundos necesitás?", layout: "people", mystery: true, art: popularCovers(4) },
    "juegos/anidle": { title: "Anidle: el anime del día", subtitle: "Un anime secreto y diez intentos.", layout: "people", mystery: true, art: popularCovers(8) },
    "iniciar-sesion": { title: "Entrá a Anitrack", subtitle: "Conectá MyAnimeList y seguí tu progreso desde cualquier dispositivo.", layout: "covers", art: popularCovers(18) },
    "mi-lista": { title: "Mi lista de anime", subtitle: "Lo que estás viendo, lo pendiente y lo terminado.", layout: "covers", art: popularCovers(22) },
    perfil: { title: "Mi perfil de anime", subtitle: "Tus estadísticas y los géneros que más mirás.", layout: "covers", art: popularCovers(26) },
    recomendaciones: { title: "Recomendaciones para vos", subtitle: "Animes sugeridos a partir de los que te gustaron.", layout: "covers", art: popularCovers(30) },
    terminos: { title: "Términos de uso", subtitle: "Las condiciones para usar Anitrack.", layout: "covers", art: popularCovers(12) },
    privacidad: { title: "Política de privacidad", subtitle: "Qué datos guarda Anitrack y para qué los usa.", layout: "covers", art: popularCovers(15) },
};

type Person = { name: string; image: string | null };

/** AniList serves a grey ".../default.jpg" silhouette for people without a photo. */
export function peopleTiles(people: Person[]): Tile[] {
    return people.flatMap(({ name, image }) => (image && !image.includes("/default.") ? [{ src: image, label: name }] : []));
}

function animeSubtitle(anime: Anime): string {
    return [
        anime.seasonYear ?? anime.startDate?.year,
        anime.episodes && `${anime.episodes} ${anime.episodes === 1 ? "episodio" : "episodios"}`,
        anime.genres?.slice(0, 2).join(", "),
    ].filter(Boolean).join(" · ");
}

async function animeCard(id: string, view: string | undefined): Promise<ShareCardData | null> {
    if (view && view !== "personajes" && view !== "staff") return null;

    const anime = await getAnimeByAnyId(id);
    if (!anime) return null;

    const name = anime.title?.romaji || anime.title?.english || "Anime";
    const cover = toTiles([coverOf(anime)]);
    const background = anime.bannerImage || undefined;

    if (!view) return { title: name, subtitle: animeSubtitle(anime), layout: "cover", tiles: cover, background };

    const people = view === "personajes" ? await getAnimeCharacters(anime.id, 1) : await getAnimeStaff(anime.id, 1);
    const faces = peopleTiles(people?.items ?? []).slice(0, 4);
    const card = view === "personajes"
        ? { title: `Personajes de ${name}`, subtitle: "Protagonistas, secundarios y sus voces." }
        : { title: `Staff de ${name}`, subtitle: "Las personas detrás del anime." };

    return faces.length > 0
        ? { ...card, layout: "people", tiles: faces, background }
        : { ...card, layout: "cover", tiles: cover, background };
}

async function profileCard(username: string): Promise<ShareCardData | null> {
    const profile = await getPublicProfile(username);
    if (!profile) return null;

    const stats = profile.list?.statistics;
    const subtitle = stats
        ? [
              `${stats.numCompleted.toLocaleString("es-AR")} completados`,
              `${stats.episodesWatched.toLocaleString("es-AR")} episodios`,
              stats.meanScore > 0 && `nota media ${stats.meanScore.toLocaleString("es-AR")}`,
          ].filter(Boolean).join(" · ")
        : "Mi perfil de anime en Anitrack.";
    const covers = new Set([...(profile.list?.favorites ?? []), ...(profile.list?.topRated ?? []), ...(profile.list?.watching ?? [])].map(({ cover }) => cover));
    return { title: profile.username, subtitle, layout: "people", tiles: toTiles([...covers]).slice(0, 4) };
}

/** The recap is private, so its link preview says nothing about whoever shares it. */
async function recapCard(value: string): Promise<ShareCardData | null> {
    const year = parseRecapYear(value);
    if (!year) return null;
    return { title: `Tu ${year} en anime`, subtitle: "Cuánto viste, tus géneros y tus mejores notas.", layout: "covers", tiles: await popularCovers(11)().catch(() => []) };
}

/** Card for a page path split in segments, or null when the page has none. */
export async function getShareCard(path: string[]): Promise<ShareCardData | null> {
    if (path[0] === "anime" && path[1]) return animeCard(path[1], path[2]);
    if (path[0] === "u") return path[1] && path.length === 2 ? profileCard(path[1]) : null;

    if (path[0] === "recap") return path.length === 2 ? recapCard(path[1]) : null;

    const key = path.join("/");
    if (!Object.hasOwn(FIXED_CARDS, key)) return null;

    const { art, ...card } = FIXED_CARDS[key];
    return { ...card, tiles: await art().catch(() => []) };
}
