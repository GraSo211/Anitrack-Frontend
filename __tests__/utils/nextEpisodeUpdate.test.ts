import { nextEpisodeUpdate } from "@/utils/nextEpisodeUpdate";
import type { Status } from "@/types/anime/Anime";

const item = (status: Status, episodesWatched: number | null, episodes: number | null = 12, isRewatching = false) =>
  ({ status, episodesWatched, episodes, isRewatching });

describe("nextEpisodeUpdate", () => {
  it("suma un episodio", () => {
    expect(nextEpisodeUpdate(item("watching", 3))).toEqual({ status: "watching", numEpisodes: 4 });
  });
  it("suma sin conocer el total", () => {
    expect(nextEpisodeUpdate(item("watching", 7, null))).toEqual({ status: "watching", numEpisodes: 8 });
  });
  it.each<Status>(["plan_to_watch", "on_hold", "dropped"])("desde %s pasa a viendo", (status) => {
    expect(nextEpisodeUpdate(item(status, 0))).toEqual({ status: "watching", numEpisodes: 1 });
  });
  it("el ultimo episodio completa el anime", () => {
    expect(nextEpisodeUpdate(item("watching", 11))).toEqual({ status: "completed", numEpisodes: 12 });
  });
  it("no hay nada que sumar si ya esta todo visto", () => {
    expect(nextEpisodeUpdate(item("completed", 12))).toBeNull();
    expect(nextEpisodeUpdate(item("completed", 7, null))).toBeNull();
  });
  it("durante un rewatch conserva el estado", () => {
    expect(nextEpisodeUpdate(item("completed", 3, 12, true))).toEqual({ numEpisodes: 4 });
  });
  it("terminar un rewatch suma una vez", () => {
    expect(nextEpisodeUpdate(item("completed", 11, 12, true), 1)).toEqual({ numEpisodes: 12, rewatching: false, timesRewatched: 2 });
  });
});
