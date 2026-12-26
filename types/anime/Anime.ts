import type { AnimeCharacter, AnimeRanking, AnimeTag, PageResult, StaffMember, StreamingLink } from "@/types/anime/AnimeExtras";

export type Anime = {
    id: number;
    malId: number;
    title: {
        romaji?: string;
        english?: string;
    } | null;
    status?: string;
    /** En español si el backend pudo traducirla; si no, el original en inglés. */
    description?: string;
    /** Original de AniList (inglés); solo viene cuando `description` es una traducción. */
    descriptionOriginal?: string;
    descriptionTranslated?: boolean;
    /** Todavía en inglés pero la traducción puede estar lista en breve. */
    descriptionTranslationPending?: boolean;
    startDate?: {
        year?: number;
        month?: number;
        day?: number;
    };
    endDate?: {
        year?: number;
        month?: number;
        day?: number;
    };
    season?: string;
    seasonYear?: number;
    episodes?: number;
    duration?: number;
    countryOfOrigin?: string;
    source?: string;
    trailer?: {
        id?: number;
        site?: string;
        thumbnail?: string;
    };
    coverImage?: {
        extraLarge?: string;
        large?: string;
        medium?: string;
        color?: string;
    };
    bannerImage?: string;
    genres: string[];
    synonyms: string[];
    averageScore?: number;
    popularity?: number;
    relations?: {
        items: {
            relatedMediaId: number;
            relatedTitle: string;
            relatedImage: string;
        }[];
    };
    studio?: string;
    isAdult?: boolean;
    rankings?: AnimeRanking[] | null;
    tags?: AnimeTag[] | null;
    streamingLinks?: StreamingLink[] | null;
    characters?: PageResult<AnimeCharacter> | null;
    staff?: PageResult<StaffMember> | null;
    nextAiringEpisode?: {
        id?: number;
        airingAt?: number;
        timeUntilAiring?: number;
        episode?: number;
        mediaId?: number;
    };
};

export type AnimeCard = {
    id: number;
    idMal?: number | null;
    title: { romaji?: string; english?: string };
    coverImage: { extraLarge?: string; large?: string; medium?: string; color?: string };
    format?: string | null;
    averageScore?: number | null;
    genres?: string[] | null;
    description?: string | null;
    bannerImage?: string | null;
};

export type AnimeReleasing = {
    id: number;
    idMal?: number | null;
    title: {
        romaji?: string | null;
        english?: string | null;
    };
    coverImage: {
        extraLarge?: string | null;
        large?: string | null;
        medium?: string | null;
        color?: string | null;
    };
    nextAiringEpisode: {
        id: number;
        airingAt: number;
        timeUntilAiring: number;
        episode: number;
        mediaId: number;
    } | null;
    schedule?: string;
};

export type AnimesByName = {
    id: number;
    idMal: number;
    title: {
        romaji?: string;
        english?: string;
    };
    coverImage?: {
        extraLarge?: string;
        large?: string;
        medium?: string;
        color?: string;
    };
};

export type AnimeList = {
  animeList: AnimeItem[];
};

export type AnimeItem = {
  id: number;
  title: string;
  mainPicture: Picture;
  status: Status;
  score: number;
  episodesWatched: number | null;
  isRewatching: boolean;
  updatedAt?: string | null;
};

export type Picture = {
  medium: string;
  large: string;
};

export type Status =
  | "watching"
  | "completed"
  | "on_hold"
  | "dropped"
  | "plan_to_watch";



export type AnimeStatus = {
  status: Status|null;
  score: number;
  numEpisodes: number;
  rewatching: boolean;
  timesRewatched: number;
  comments: string;
  startDate: string | null;
  finishDate: string | null;
};

/** Cambios para guardar: lo que no se manda queda como estaba en MyAnimeList. */
export type ListStatusUpdate = {
  status?: Status;
  score?: number;
  numEpisodes?: number;
  rewatching?: boolean;
  timesRewatched?: number;
  comments?: string;
  /** Vacía la borra. */
  startDate?: string;
  finishDate?: string;
};

export type AnimeTopSeason = {
    id: number;
    title: {
        romaji: string;
        english: string | null;
    } | null
    bannerImage: string | null;
    averageScore: number | null;
    popularity: number | null;
}