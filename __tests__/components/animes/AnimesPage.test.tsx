import { act, render, screen, waitFor } from "@testing-library/react";
import AnimesPage from "@/components/animes/AnimesPage";
import { getFilteredAnimes } from "@/actions/animes/getFilteredAnimes";
import { EMPTY_FILTERS } from "@/utils/animeFilters";
import type { AnimeCard } from "@/types/anime/Anime";

jest.mock("@/actions/animes/getFilteredAnimes", () => ({ getFilteredAnimes: jest.fn() }));
jest.mock("@/components/anime-general/filters/Filters", () => ({
  __esModule: true,
  default: ({ setYear }: { setYear: (y: string) => void }) => (
    <button onClick={() => setYear("2024")}>año 2024</button>
  ),
}));
jest.mock("@/components/anime-general/horizontal-list/AnimeCard", () => ({
  __esModule: true,
  default: ({ anime }: { anime: AnimeCard }) => <a href={`/anime/a-${anime.id}`}>{anime.title.romaji}</a>,
}));

const mockedFetch = getFilteredAnimes as jest.Mock;
const card = (id: number, romaji: string) => ({ id, title: { romaji } }) as AnimeCard;

describe("AnimesPage", () => {
  beforeEach(() => {
    mockedFetch.mockReset();
    window.history.replaceState(null, "", "/animes");
  });

  it("muestra los animes que vienen del servidor sin volver a pedirlos", () => {
    render(<AnimesPage genres={[]} tags={[]} initialFilters={EMPTY_FILTERS} initialAnimes={[card(1, "Frieren")]} />);
    expect(screen.getByRole("link", { name: "Frieren" })).toHaveAttribute("href", "/anime/a-1");
    expect(mockedFetch).not.toHaveBeenCalled();
  });

  it("al cambiar un filtro pide de nuevo y lo refleja en la URL", async () => {
    mockedFetch.mockResolvedValue([card(2, "Dandadan")]);
    render(<AnimesPage genres={[]} tags={[]} initialFilters={EMPTY_FILTERS} initialAnimes={[card(1, "Frieren")]} />);

    screen.getByRole("button", { name: "año 2024" }).click();

    await waitFor(() => expect(screen.getByRole("link", { name: "Dandadan" })).toBeInTheDocument());
    expect(mockedFetch).toHaveBeenCalledWith(expect.objectContaining({ year: "2024", cant: 25 }));
    expect(window.location.search).toBe("?year=2024");
  });

  it("muestra el error si el servidor no pudo traer el catalogo", () => {
    render(<AnimesPage genres={[]} tags={[]} initialFilters={EMPTY_FILTERS} initialAnimes={null} />);
    expect(screen.getByText("No se pudieron cargar los animes")).toBeInTheDocument();
  });

  describe("scroll infinito", () => {
    let trigger: () => void;
    beforeEach(() => {
      trigger = () => {};
      (global as unknown as { IntersectionObserver: unknown }).IntersectionObserver = class {
        constructor(cb: (e: { isIntersecting: boolean }[]) => void) {
          trigger = () => cb([{ isIntersecting: true }]);
        }
        observe() {}
        disconnect() {
          trigger = () => {};
        }
      };
    });
    afterEach(() => {
      delete (global as unknown as { IntersectionObserver?: unknown }).IntersectionObserver;
    });

    const fullPage = Array.from({ length: 25 }, (_, i) => card(i + 1, `Anime ${i + 1}`));

    it("al llegar al final pide la página siguiente y la agrega sin duplicados", async () => {
      mockedFetch.mockResolvedValue([card(25, "Anime 25"), card(26, "Anime 26")]);
      render(<AnimesPage genres={[]} tags={[]} initialFilters={EMPTY_FILTERS} initialAnimes={fullPage} />);

      await act(async () => trigger());

      await waitFor(() => expect(screen.getByRole("link", { name: "Anime 26" })).toBeInTheDocument());
      expect(mockedFetch).toHaveBeenCalledWith(expect.objectContaining({ page: 2, cant: 25 }));
      expect(screen.getAllByRole("link", { name: "Anime 25" })).toHaveLength(1);
    });

    it("deja de pedir cuando la última página viene incompleta", async () => {
      mockedFetch.mockResolvedValue([card(26, "Anime 26")]);
      render(<AnimesPage genres={[]} tags={[]} initialFilters={EMPTY_FILTERS} initialAnimes={fullPage} />);

      await act(async () => trigger());
      await waitFor(() => expect(screen.getByRole("link", { name: "Anime 26" })).toBeInTheDocument());
      await act(async () => trigger());

      expect(mockedFetch).toHaveBeenCalledTimes(1);
    });

    it("no pide más si la primera página ya viene incompleta", () => {
      render(<AnimesPage genres={[]} tags={[]} initialFilters={EMPTY_FILTERS} initialAnimes={[card(1, "Frieren")]} />);
      act(() => trigger());
      expect(mockedFetch).not.toHaveBeenCalled();
    });
  });
});
