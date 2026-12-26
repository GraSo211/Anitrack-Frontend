import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import GameResult from "@/components/games/GameResult";
import type { Play } from "@/types/games/Game";

jest.mock("@/components/general-components/useSession", () => ({ useSession: () => "authenticated" }));

const play: Play = { playId: "p", game: "escena", day: "2026-12-25", score: 6000, totalRounds: 5, currentRound: 5, finished: true, difficulty: null, round: null, lastResult: null, summary: [] };

it("una partida de ayer no se muestra como la de hoy y permite empezar la nueva", async () => {
  global.fetch = jest.fn(async (url: string) => ({
    ok: true, json: async () => (url.includes("ranking") ? { entries: [], me: null }
      : { day: "2026-12-26", nextReset: "2126-12-27T03:00:00Z", streak: 1, games: [{ game: "escena", available: true, status: "NEW", score: null, position: null }] }),
  })) as unknown as typeof fetch;
  const onRestart = jest.fn();
  render(<GameResult play={play} onRestart={onRestart} />);
  expect(await screen.findByText("Tu puntaje de ayer")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Jugar el reto de hoy" }));
  expect(onRestart).toHaveBeenCalled();
});
