import { withAutoDates } from "@/utils/autoDates";
import type { AnimeStatus } from "@/types/anime/Anime";

const TODAY = "2026-12-26";
const saved = (changes: Partial<AnimeStatus> = {}): AnimeStatus => ({
  status: "plan_to_watch", score: 0, numEpisodes: 0, rewatching: false, timesRewatched: 0, comments: "", startDate: null, finishDate: null, ...changes,
});

describe("withAutoDates", () => {
  it("pasar a viendo pone la fecha de inicio", () => {
    expect(withAutoDates(saved(), { status: "watching" }, TODAY)).toEqual({ status: "watching", startDate: TODAY });
  });
  it("marcar el primer episodio pone la fecha de inicio", () => {
    expect(withAutoDates(saved({ status: "watching" }), { numEpisodes: 1 }, TODAY)).toEqual({ numEpisodes: 1, startDate: TODAY });
  });
  it("completar pone la fecha de fin", () => {
    expect(withAutoDates(saved({ status: "watching", numEpisodes: 11 }), { status: "completed", numEpisodes: 12 }, TODAY))
      .toEqual({ status: "completed", numEpisodes: 12, finishDate: TODAY });
  });
  it("completar directo no inventa la fecha de inicio", () => {
    expect(withAutoDates(saved(), { status: "completed", numEpisodes: 12 }, TODAY))
      .toEqual({ status: "completed", numEpisodes: 12, finishDate: TODAY });
  });
  it("retomar un anime ya empezado no inventa la fecha de inicio", () => {
    expect(withAutoDates(saved({ status: "on_hold", numEpisodes: 5 }), { status: "watching" }, TODAY)).toEqual({ status: "watching" });
  });
  it("no pisa fechas guardadas, tampoco las parciales", () => {
    expect(withAutoDates(saved({ startDate: "2017" }), { status: "watching" }, TODAY)).toEqual({ status: "watching" });
    expect(withAutoDates(saved({ status: "watching", finishDate: "2020-01-01" }), { status: "completed" }, TODAY)).toEqual({ status: "completed" });
  });
  it("respeta la fecha que manda el usuario", () => {
    expect(withAutoDates(saved(), { status: "watching", startDate: "" }, TODAY)).toEqual({ status: "watching", startDate: "" });
  });
  it("no toca las fechas en un rewatch", () => {
    const rewatching = saved({ status: "completed", rewatching: true });
    expect(withAutoDates(rewatching, { numEpisodes: 1 }, TODAY)).toEqual({ numEpisodes: 1 });
    const start = { status: "completed", rewatching: true, numEpisodes: 0 } as const;
    expect(withAutoDates(saved({ status: "watching" }), start, TODAY)).toEqual(start);
  });
  it("los demas cambios quedan igual", () => {
    expect(withAutoDates(saved({ status: "completed", numEpisodes: 12 }), { score: 9 }, TODAY)).toEqual({ score: 9 });
  });
});
