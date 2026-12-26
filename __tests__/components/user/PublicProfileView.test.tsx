import { render, screen } from "@testing-library/react";
import PublicProfileView from "@/components/user/PublicProfileView";
import type { PublicProfile } from "@/types/user/PublicProfile";

const title = { id: 20, title: "Naruto", cover: null, score: 8, episodesWatched: 3, episodes: 12 };
const profile: PublicProfile = {
  username: "Graso", picture: null,
  list: {
    statistics: { numWatching: 1, numCompleted: 3, numOnHold: 0, numDropped: 0, numPlanToWatch: 0, numTotal: 4, episodesWatched: 40, daysWatched: 0.7, meanScore: 8.5 },
    scores: [0, 0, 0, 0, 0, 0, 0, 2, 1, 0],
    genres: [{ name: "Action", count: 3, percent: 75 }],
    favorites: [], topRated: [title], watching: [{ ...title, id: 21, title: "Bleach" }],
  },
  games: { streak: 2, results: [{ game: "anidle", played: 5, best: 9000 }] },
};

describe("PublicProfileView", () => {
  beforeAll(() => {
    window.matchMedia = jest.fn().mockReturnValue({ matches: true });
  });

  it("muestra lista, favoritos, lo que ve y sus juegos", () => {
    render(<PublicProfileView profile={profile} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Graso");
    expect(screen.getByRole("link", { name: /Naruto/ })).toHaveAttribute("href", "/anime/m-20");
    expect(screen.getByText("3 / 12 ep")).toBeInTheDocument();
    expect(screen.getByText("Anidle")).toBeInTheDocument();
    expect(screen.getByText(/9\.000 pts/)).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Completado/ })).not.toBeInTheDocument();
  });

  it("con la lista privada lo explica y conserva los juegos", () => {
    render(<PublicProfileView profile={{ ...profile, list: null }} />);
    expect(screen.getByText("Lista privada")).toBeInTheDocument();
    expect(screen.getByText("Anidle")).toBeInTheDocument();
  });

  it("sin juegos ni animes no deja paneles vacios", () => {
    const list = { ...profile.list!, statistics: { ...profile.list!.statistics, numTotal: 0 }, scores: Array(10).fill(0), genres: [], favorites: [], topRated: [], watching: [] };
    render(<PublicProfileView profile={{ ...profile, list, games: null }} />);
    expect(screen.getByText("Todavía no hay animes")).toBeInTheDocument();
    expect(screen.queryByText("Juegos diarios")).not.toBeInTheDocument();
    expect(screen.queryByText("Mejor puntuados")).not.toBeInTheDocument();
  });

  it("los favoritos elegidos reemplazan a los mejor puntuados", () => {
    const favorites = [{ ...title, id: 30, title: "Monster" }];
    render(<PublicProfileView profile={{ ...profile, list: { ...profile.list!, favorites } }} />);
    expect(screen.getByRole("heading", { name: "Favoritos" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Monster/ })).toBeInTheDocument();
    expect(screen.queryByText("Mejor puntuados")).not.toBeInTheDocument();
  });
});
