import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import GamesHub from "@/components/games/GamesHub";
import { useSession } from "@/components/general-components/useSession";

jest.mock("@/components/general-components/useSession", () => ({ useSession: jest.fn() }));
const fetchMock = jest.fn();
const game = (slug: string, extra = {}) => ({ game: slug, available: true, status: "NEW", score: null, position: null, ...extra });
const today = {
  day: "2026-12-25", nextReset: "2126-12-26T03:00:00Z", streak: 3,
  games: [game("escena", { available: false }), game("personajes", { status: "IN_PROGRESS", score: 400 }), game("openings"), game("anidle", { status: "FINISHED", score: 8000, position: 12 })],
};

beforeEach(() => {
  (useSession as jest.Mock).mockReturnValue("anonymous");
  global.fetch = fetchMock.mockReset().mockImplementation(async (url: string) => ({
    ok: true, status: 200, json: async () => (url.includes("ranking") ? { entries: [], me: null } : today),
  }));
});

describe("GamesHub", () => {
  it("muestra los cuatro juegos con su estado", async () => {
    render(<GamesHub />);
    expect(await screen.findByRole("link", { name: /Anidle/ })).toHaveAttribute("href", "/juegos/anidle");
    expect(screen.getByText("8.000 pts")).toBeInTheDocument();
    expect(screen.getByText(/#12/)).toBeInTheDocument();
    expect(screen.getByText("No disponible hoy")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Escena/ })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Personajes/ })).toHaveTextContent("Continuar");
    expect(screen.getByText(/3 días/)).toBeInTheDocument();
  });

  it("invita a iniciar sesión y avisa qué datos se muestran", async () => {
    render(<GamesHub />);
    expect(await screen.findByRole("link", { name: /Iniciá sesión/ })).toHaveAttribute("href", "/iniciar-sesion");
    expect(screen.getByText(/nombre y foto de MyAnimeList/)).toBeInTheDocument();
  });

  it("cambia el juego y el período del ranking", async () => {
    render(<GamesHub />);
    expect(await screen.findByText("Todavía no hay puntajes")).toBeInTheDocument();
    const panel = screen.getByRole("region", { name: "Ranking" });
    await userEvent.click(within(panel).getByRole("button", { name: "Openings" }));
    await userEvent.click(within(panel).getByRole("button", { name: "Mes" }));
    await waitFor(() => expect(fetchMock).toHaveBeenLastCalledWith("/api/games/openings/ranking?period=mes", expect.anything()));
  });

  it("al empezar un día nuevo se actualiza sola", async () => {
    jest.useFakeTimers({ now: new Date("2026-12-26T02:59:00Z") });
    try {
      let day = { ...today, nextReset: "2026-12-26T03:00:00Z" };
      fetchMock.mockImplementation(async (url: string) => ({ ok: true, status: 200, json: async () => (url.includes("ranking") ? { entries: [], me: null } : day) }));
      render(<GamesHub />);
      await act(async () => { await jest.advanceTimersByTimeAsync(10); });
      expect(screen.getByText("8.000 pts")).toBeInTheDocument();
      day = { ...day, day: "2026-12-26", nextReset: "2026-12-27T03:00:00Z", games: today.games.map((g) => ({ ...g, status: "NEW", score: null, position: null })) };
      await act(async () => { await jest.advanceTimersByTimeAsync(65_000); });
      expect(screen.queryByText("8.000 pts")).not.toBeInTheDocument();
    } finally {
      jest.useRealTimers();
    }
  });

  it("si falla la carga permite reintentar", async () => {
    let down = true;
    const working = fetchMock.getMockImplementation()!;
    fetchMock.mockImplementation(async (url: string) => {
      if (url.includes("today") && down) {
        down = false;
        throw new Error("x");
      }
      return working(url);
    });
    render(<GamesHub />);
    await userEvent.click(await screen.findByRole("button", { name: "Reintentar" }));
    expect(await screen.findByRole("link", { name: /Anidle/ })).toBeInTheDocument();
  });
});
