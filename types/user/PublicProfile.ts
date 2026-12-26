import type { GameSlug } from "@/types/games/Game";

export type PublicTitle = {
  id: number;
  title: string;
  cover: string | null;
  score: number;
  episodesWatched: number;
  /** 0 when the total is unknown. */
  episodes: number;
};

export type PublicProfile = {
  username: string;
  picture: string | null;
  /** null when the MyAnimeList list is private. */
  list: {
    statistics: {
      numWatching: number;
      numCompleted: number;
      numOnHold: number;
      numDropped: number;
      numPlanToWatch: number;
      numTotal: number;
      episodesWatched: number;
      daysWatched: number;
      meanScore: number;
    };
    /** How many titles have each score, from 1 to 10. */
    scores: number[];
    genres: { name: string; count: number; percent: number }[];
    /** Picked by the owner; empty when they picked none. */
    favorites: PublicTitle[];
    topRated: PublicTitle[];
    watching: PublicTitle[];
  } | null;
  /** null when they never played or chose to hide it. */
  games: { streak: number; results: { game: GameSlug; played: number; best: number }[] } | null;
};

export type ShareSettings = { username: string; enabled: boolean; showGames: boolean; favorites: number[] };
