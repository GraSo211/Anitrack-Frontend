import { render, screen, waitFor, fireEvent, act } from "@testing-library/react";
import { AnimeStatusProvider, useAnimeStatus } from "@/components/anime/right-section/AnimeStatusContext";
import EpisodesPanel from "@/components/anime/right-section/EpisodesPanel";
import { getMyAnimeStatus } from "@/actions/anime-list/getMyAnimeStatus";
import { modifyAnimeToList } from "@/actions/anime-list/modifyAnimeToList";
import { useSessionStore } from "@/stores/session";

jest.mock("@/actions/anime-list/getMyAnimeStatus", () => ({ getMyAnimeStatus: jest.fn() }));
jest.mock("@/actions/anime-list/addAnimeToList", () => ({ addAnimeToList: jest.fn() }));
jest.mock("@/actions/anime-list/modifyAnimeToList", () => ({ modifyAnimeToList: jest.fn() }));

const mockedStatus = getMyAnimeStatus as jest.Mock;
const mockedModify = modifyAnimeToList as jest.Mock;

function Probe() {
  const { numEpisodes } = useAnimeStatus();
  return <p>vistos: {numEpisodes}</p>;
}

function renderPanel(episodes: number) {
  return render(
    <AnimeStatusProvider id={1} episodes={episodes}>
      <Probe />
      <EpisodesPanel />
    </AnimeStatusProvider>
  );
}

describe("EpisodesPanel paginado", () => {
  beforeEach(() => {
    mockedStatus.mockReset();
    mockedModify.mockReset();
    mockedModify.mockResolvedValue(undefined);
    useSessionStore.setState({ status: "authenticated" });
  });
  afterEach(() => useSessionStore.setState({ status: "loading" }));

  it("con 50 episodios o menos no muestra selector", async () => {
    mockedStatus.mockResolvedValue({ status: "watching", score: 0, numEpisodes: 0 });
    renderPanel(12);
    expect(screen.getByText("Capítulo 12")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "1–12" })).not.toBeInTheDocument();
    await waitFor(() => expect(mockedStatus).toHaveBeenCalled());
  });

  it("con 120 episodios y 60 vistos dibuja solo 51–100 y marca ese rango como seleccionado", async () => {
    mockedStatus.mockResolvedValue({ status: "watching", score: 0, numEpisodes: 60 });
    renderPanel(120);
    await waitFor(() => expect(screen.getByText("Capítulo 51")).toBeInTheDocument());
    expect(screen.queryByText("Capítulo 1")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "51–100" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "1–50" })).toHaveAttribute("aria-pressed", "false");
  });

  it("cuando el estado llega tarde salta al bloque correcto", async () => {
    let resolve: (v: unknown) => void = () => {};
    mockedStatus.mockReturnValue(new Promise((r) => { resolve = r; }));
    renderPanel(120);
    expect(screen.getByText("Capítulo 1")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "1–50" })).toHaveAttribute("aria-pressed", "true");
    await act(async () => resolve({ status: "watching", score: 0, numEpisodes: 60 }));
    await waitFor(() => expect(screen.getByText("Capítulo 51")).toBeInTheDocument());
    expect(screen.queryByText("Capítulo 1")).not.toBeInTheDocument();
  });

  it("después de marcar un episodio no cambia de bloque solo", async () => {
    mockedStatus.mockResolvedValue({ status: "watching", score: 0, numEpisodes: 49 });
    renderPanel(120);
    await waitFor(() => expect(screen.getByText("vistos: 49")).toBeInTheDocument());
    expect(screen.getByText("Capítulo 50")).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: "Marcar capítulo 50 como visto" })[0]);
    await waitFor(() => expect(screen.getByText("vistos: 50")).toBeInTheDocument());
    expect(screen.getByText("Capítulo 50")).toBeInTheDocument();
    expect(screen.queryByText("Capítulo 51")).not.toBeInTheDocument();
  });

  it("el modo consecutivo marca episodios de bloques anteriores", async () => {
    mockedStatus.mockResolvedValue({ status: "watching", score: 0, numEpisodes: 0 });
    renderPanel(120);
    await waitFor(() => expect(mockedStatus).toHaveBeenCalled());
    await waitFor(() => expect(screen.getByText("vistos: 0")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: "51–100" }));
    fireEvent.click(screen.getAllByRole("button", { name: "Marcar capítulo 60 como visto" })[0]);
    await waitFor(() => expect(screen.getByText("vistos: 60")).toBeInTheDocument());
    expect(screen.getByText("Capítulo 60")).toBeInTheDocument();
  });
});
