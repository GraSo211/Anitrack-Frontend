import type { Recap, RecapTitle } from "@/types/user/Recap";

/** The year's anime worth showing, best first and without repeats. */
export function featuredAnime({ topRated, studio, longest }: Recap): RecapTitle[] {
  const all = [...topRated, ...(longest ? [longest] : []), ...(studio?.animes ?? [])];
  return all.filter((item, index) => all.findIndex(({ id }) => id === item.id) === index);
}
