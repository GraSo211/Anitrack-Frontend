import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import AnimeListWithFilters from "@/components/anime-general/animeList/AnimeListWithFilters";
import { localToday } from "@/utils/autoDates";
import { consumeListChanged, markListChanged } from "@/utils/listFreshness";
import type { EnrichedAnimeItem } from "@/actions/anime-list/getAnimeListEnriched";
import type { AnimeStatus } from "@/types/anime/Anime";
import { getMyAnimeStatus } from "@/actions/anime-list/getMyAnimeStatus";
import { modifyAnimeToList } from "@/actions/anime-list/modifyAnimeToList";

const mockRefresh = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ refresh: mockRefresh }) }));
jest.mock("next/image", () => ({
  __esModule: true,
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />,
}));
jest.mock("@/components/anime-general/filters/Filters", () => ({ __esModule: true, default: () => null }));
jest.mock("@/components/anime-general/animeList/import/CsvImportPanel", () => ({ __esModule: true, default: () => null }));
jest.mock("@/actions/anime-list/getMyAnimeStatus", () => ({ getMyAnimeStatus: jest.fn() }));
jest.mock("@/actions/anime-list/modifyAnimeToList", () => ({ modifyAnimeToList: jest.fn() }));

const modify = modifyAnimeToList as jest.Mock;
const readStatus = getMyAnimeStatus as jest.Mock;

const saved = (changes: Partial<AnimeStatus> = {}): AnimeStatus =>
  ({ status: "watching", score: 8, numEpisodes: 11, rewatching: false, timesRewatched: 0, comments: "", startDate: "2026-01-01", finishDate: "2026-02-01", ...changes });

const renderList = (extra: Partial<EnrichedAnimeItem> = {}) =>
  render(
    <AnimeListWithFilters
      genres={[]}
      tags={[]}
      animeList={{
        animeList: [{
          id: 20, title: "Naruto", mainPicture: { medium: "/m.png", large: "/l.png" }, status: "watching", score: 8,
          episodesWatched: 11, isRewatching: false, genres: [], season: "", seasonYear: null, animeStatus: "", episodes: 12, ...extra,
        }],
      }}
    />,
  );
const plusOne = () => screen.getByRole("button", { name: "Sumar un episodio a Naruto" });

describe("PlusOneButton", () => {
  beforeEach(() => {
    modify.mockReset().mockResolvedValue({});
    readStatus.mockReset().mockResolvedValue(saved());
    consumeListChanged();
  });

  it("actualiza la tarjeta y las pestañas sin recargar", async () => {
    renderList();
    fireEvent.click(plusOne());
    expect(await screen.findByText("12 / 12 ep")).toBeInTheDocument();
    expect(modify).toHaveBeenCalledWith(20, { status: "completed", numEpisodes: 12 });
    const tabs = within(screen.getByRole("group", { name: "Estado en tu lista" }));
    expect(tabs.getByRole("button", { name: /Completado\s*1/ })).toBeInTheDocument();
    expect(tabs.getByRole("button", { name: /Viendo\s*0/ })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Sumar un episodio/ })).not.toBeInTheDocument();
  });

  it("dos clics seguidos hacen un solo pedido", async () => {
    readStatus.mockResolvedValue(saved({ numEpisodes: 3 }));
    renderList({ episodesWatched: 3 });
    const button = plusOne();
    fireEvent.click(button);
    fireEvent.click(button);
    await screen.findByText("04 / 12 ep");
    expect(modify).toHaveBeenCalledTimes(1);
  });

  it.each([["rechaza", () => Promise.resolve(null)], ["se corta", () => Promise.reject(new Error("down"))]])(
    "si el guardado %s la tarjeta no cambia y se avisa",
    async (_, answer) => {
      modify.mockImplementation(answer);
      readStatus.mockResolvedValue(saved({ numEpisodes: 3 }));
      renderList({ episodesWatched: 3 });
      fireEvent.click(plusOne());
      expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo guardar");
      expect(screen.getByText("03 / 12 ep")).toBeInTheDocument();
      expect(plusOne()).toBeEnabled();
    },
  );

  it("al terminar un rewatch suma sobre el contador guardado", async () => {
    readStatus.mockResolvedValue(saved({ status: "completed", rewatching: true, timesRewatched: 1 }));
    renderList({ status: "completed", isRewatching: true });
    fireEvent.click(plusOne());
    await waitFor(() => expect(modify).toHaveBeenCalledWith(20, { numEpisodes: 12, rewatching: false, timesRewatched: 2 }));
    await waitFor(() => expect(screen.queryByRole("button", { name: /Sumar un episodio/ })).not.toBeInTheDocument());
  });

  it("si no puede leer el progreso guardado no guarda nada", async () => {
    readStatus.mockResolvedValue(null);
    renderList({ status: "completed", isRewatching: true });
    fireEvent.click(plusOne());
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(modify).not.toHaveBeenCalled();
  });

  it("el boton no queda dentro del enlace", () => {
    renderList();
    expect(plusOne().closest("a")).toBeNull();
  });

  it("suma sobre lo guardado en MyAnimeList aunque la tarjeta este vieja", async () => {
    readStatus.mockResolvedValue(saved({ numEpisodes: 8 }));
    renderList({ episodesWatched: 3 });
    fireEvent.click(plusOne());
    expect(await screen.findByText("09 / 12 ep")).toBeInTheDocument();
    expect(modify).toHaveBeenCalledWith(20, { status: "watching", numEpisodes: 9 });
  });

  it("si ya estaba completado en otro lado solo actualiza la tarjeta", async () => {
    readStatus.mockResolvedValue(saved({ status: "completed", numEpisodes: 12 }));
    renderList({ episodesWatched: 3 });
    fireEvent.click(plusOne());
    expect(await screen.findByText("12 / 12 ep")).toBeInTheDocument();
    expect(modify).not.toHaveBeenCalled();
  });

  it("no vuelve a agregar un anime que ya se quito", async () => {
    readStatus.mockResolvedValue(saved({ status: null, numEpisodes: 0 }));
    renderList({ episodesWatched: 3 });
    fireEvent.click(plusOne());
    expect(await screen.findByRole("alert")).toHaveTextContent("Ya no está en tu lista");
    expect(modify).not.toHaveBeenCalled();
  });

  it("al volver a la lista despues de un cambio pide los datos nuevos una vez", () => {
    mockRefresh.mockClear();
    renderList().unmount();
    expect(mockRefresh).not.toHaveBeenCalled();
    markListChanged();
    renderList().unmount();
    renderList().unmount();
    expect(mockRefresh).toHaveBeenCalledTimes(1);
  });

  it("pone las fechas al empezar y al terminar", async () => {
    readStatus.mockResolvedValue(saved({ status: "plan_to_watch", numEpisodes: 0, startDate: null }));
    const { unmount } = renderList({ status: "plan_to_watch", episodesWatched: 0 });
    fireEvent.click(plusOne());
    await waitFor(() => expect(modify).toHaveBeenCalledWith(20, { status: "watching", numEpisodes: 1, startDate: localToday() }));
    await screen.findByText("01 / 12 ep");
    unmount();
    readStatus.mockResolvedValue(saved({ finishDate: null }));
    renderList();
    fireEvent.click(plusOne());
    await waitFor(() => expect(modify).toHaveBeenLastCalledWith(20, { status: "completed", numEpisodes: 12, finishDate: localToday() }));
    await screen.findByText("12 / 12 ep");
  });
});
