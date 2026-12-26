import { fireEvent, render, screen, within } from "@testing-library/react";
import AnimeListWithFilters from "@/components/anime-general/animeList/AnimeListWithFilters";
import type { EnrichedAnimeItem } from "@/actions/anime-list/getAnimeListEnriched";

jest.mock("next/image", () => ({
  __esModule: true,
  default: (props: { src: string; alt: string }) => {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={props.src} alt={props.alt} />;
  },
}));
jest.mock("@/components/anime-general/filters/Filters", () => ({
  __esModule: true,
  default: ({ setTags }: { setTags: (t: string[]) => void }) => (
    <button type="button" onClick={() => setTags(["drama"])}>
      filtrar-tag
    </button>
  ),
}));
jest.mock("@/components/anime-general/animeList/import/CsvImportPanel", () => ({ __esModule: true, default: () => null }));

const item = (id: number, title: string, status: EnrichedAnimeItem["status"], extra: Partial<EnrichedAnimeItem> = {}): EnrichedAnimeItem => ({
  id,
  title,
  mainPicture: { medium: "/m.png", large: "/l.png" },
  status,
  score: 0,
  episodesWatched: 0,
  isRewatching: false,
  genres: [],
  season: "",
  seasonYear: null,
  animeStatus: "FINISHED",
  episodes: 12,
  ...extra,
});

const list = {
  animeList: [
    item(1, "Naruto", "watching", { episodesWatched: 3, score: 8 }),
    item(2, "Bleach", "completed", { episodesWatched: 12 }),
    item(3, "Monster", "watching", { episodes: null, episodesWatched: 7 }),
  ],
};

describe("AnimeListWithFilters", () => {
  it("muestra pestañas por estado con su cantidad y filtra al elegir una", () => {
    render(<AnimeListWithFilters animeList={list} genres={[]} tags={[]} />);

    const group = screen.getByRole("group", { name: "Estado en tu lista" });
    expect(within(group).getByRole("button", { name: /Todos\s*3/ })).toHaveAttribute("aria-pressed", "true");
    expect(within(group).getByRole("button", { name: /Viendo\s*2/ })).toBeInTheDocument();

    fireEvent.click(within(group).getByRole("button", { name: /Completado\s*1/ }));

    expect(screen.getByText("Bleach")).toBeInTheDocument();
    expect(screen.queryByText("Naruto")).not.toBeInTheDocument();
    expect(window.location.search).toBe("?status=completed");
  });

  it("arranca en la pestaña del parámetro ?status", () => {
    render(<AnimeListWithFilters animeList={list} genres={[]} tags={[]} initialListStatus="watching" />);

    expect(screen.getByText("Naruto")).toBeInTheDocument();
    expect(screen.getByText("Monster")).toBeInTheDocument();
    expect(screen.queryByText("Bleach")).not.toBeInTheDocument();
  });

  it("muestra el progreso con y sin total de episodios, y oculta puntuaciones vacías", () => {
    render(<AnimeListWithFilters animeList={list} genres={[]} tags={[]} />);

    expect(screen.getByText("03 / 12 ep")).toBeInTheDocument();
    expect(screen.getByText("07 ep")).toBeInTheDocument();
    expect(screen.getAllByText("8")).toHaveLength(1);
  });

  it("filtra por tags (sin distinguir mayúsculas)", () => {
    const tagged = {
      animeList: [
        item(1, "Naruto", "watching", { tags: ["Shounen"] }),
        item(2, "Monster", "completed", { tags: ["Drama", "Psychological"] }),
        item(3, "Bleach", "completed"),
      ],
    };
    render(<AnimeListWithFilters animeList={tagged} genres={[]} tags={[]} />);
    fireEvent.click(screen.getByText("filtrar-tag"));

    expect(screen.getByText("Monster")).toBeInTheDocument();
    expect(screen.queryByText("Naruto")).not.toBeInTheDocument();
    expect(screen.queryByText("Bleach")).not.toBeInTheDocument();
  });

  const titles = () => screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);

  it("busca por titulo dentro de la pestaña elegida", () => {
    render(<AnimeListWithFilters animeList={list} genres={[]} tags={[]} initialListStatus="watching" />);
    fireEvent.change(screen.getByLabelText("Buscar en tu lista"), { target: { value: "blea" } });
    expect(screen.queryByText("Bleach")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Todos/ }));
    expect(titles()).toEqual(["Bleach"]);
  });

  it("ordena la lista", () => {
    render(<AnimeListWithFilters animeList={list} genres={[]} tags={[]} />);
    expect(titles()).toEqual(["Bleach", "Monster", "Naruto"]);
    fireEvent.change(screen.getByLabelText("Ordenar por"), { target: { value: "score" } });
    expect(titles()).toEqual(["Naruto", "Bleach", "Monster"]);
  });
});
