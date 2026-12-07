import { render, screen, waitFor } from "@testing-library/react";
import { AnimeStatusProvider, useAnimeStatus } from "@/components/anime/right-section/AnimeStatusContext";
import SignedInOnly from "@/components/anime/right-section/SignedInOnly";
import { getMyAnimeStatus } from "@/actions/anime-list/getMyAnimeStatus";
import { useSessionStore } from "@/stores/session";

jest.mock("@/actions/anime-list/getMyAnimeStatus", () => ({ getMyAnimeStatus: jest.fn() }));
jest.mock("@/actions/anime-list/addAnimeToList", () => ({ addAnimeToList: jest.fn() }));
jest.mock("@/actions/anime-list/modifyAnimeToList", () => ({ modifyAnimeToList: jest.fn() }));

const mockedStatus = getMyAnimeStatus as jest.Mock;

function Probe() {
  const { status, numEpisodes } = useAnimeStatus();
  return <p>{status ?? "sin estado"} · {numEpisodes}</p>;
}

describe("AnimeStatusProvider en una pagina cacheada", () => {
  beforeEach(() => mockedStatus.mockReset());
  afterEach(() => useSessionStore.setState({ status: "loading" }));

  it("con sesion carga el estado del usuario y muestra los controles", async () => {
    useSessionStore.setState({ status: "authenticated" });
    mockedStatus.mockResolvedValue({ status: "watching", score: 8, numEpisodes: 5 });

    render(
      <AnimeStatusProvider id={52991} episodes={28}>
        <Probe />
        <SignedInOnly><p>controles</p></SignedInOnly>
      </AnimeStatusProvider>
    );

    await waitFor(() => expect(screen.getByText("watching · 5")).toBeInTheDocument());
    expect(mockedStatus).toHaveBeenCalledWith(52991);
    expect(screen.getByText("controles")).toBeInTheDocument();
  });

  it("sin sesion no pide nada y oculta los controles", () => {
    useSessionStore.setState({ status: "anonymous" });

    render(
      <AnimeStatusProvider id={52991} episodes={28}>
        <Probe />
        <SignedInOnly><p>controles</p></SignedInOnly>
      </AnimeStatusProvider>
    );

    expect(screen.getByText("sin estado · 0")).toBeInTheDocument();
    expect(screen.queryByText("controles")).not.toBeInTheDocument();
    expect(mockedStatus).not.toHaveBeenCalled();
  });
});
