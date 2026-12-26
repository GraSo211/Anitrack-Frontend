import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SceneGame from "@/components/games/scene/SceneGame";

jest.mock("@/components/general-components/useSession", () => ({ useSession: () => "anonymous" }));

const view = (level: number, extra = {}) => ({
  level, pointsAvailable: [2000, 1500, 1000, 500][level], frames: ["f1", "f2", "f3", "f4"].slice(0, level + 1),
  guesses: [], year: null, genres: [], titleMask: null, ...extra,
});
const play = (round: unknown, extra = {}) => ({
  playId: "p1", game: "escena", day: "2026-12-25", currentRound: 0, totalRounds: 5, finished: false, score: 0, difficulty: "EASY",
  summary: [], lastResult: null, round, ...extra,
});
const fetchMock = jest.fn();
const reply = (body: unknown) => ({ ok: true, status: 200, json: async () => body }) as Response;
const start = (round: unknown) => {
  window.scrollTo = jest.fn();
  global.fetch = fetchMock.mockReset().mockResolvedValueOnce(reply(play(round)));
  render(<SceneGame />);
};

describe("SceneGame", () => {
  it("dice cuánto pasa a valer la ronda al pedir pista y muestra la captura nueva", async () => {
    start(view(0));
    const clue = await screen.findByRole("button", { name: "Pedir pista · pasa a valer 1.500" });
    fetchMock.mockResolvedValueOnce(reply(play(view(1), { lastResult: { correct: false, roundClosed: false, points: 0 } })));
    await userEvent.click(clue);
    expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toMatchObject({ clue: true, round: 0 });
    expect(await screen.findByRole("img", { name: "Captura 2" })).toHaveAttribute("src", expect.stringContaining("f2"));

    await userEvent.click(screen.getByRole("button", { name: "Ver captura 1" }));
    expect(screen.getByRole("img", { name: "Captura 1" })).toHaveAttribute("src", expect.stringContaining("f1"));
  });

  it("en el último nivel no hay más pistas y se ve todo lo desbloqueado", async () => {
    start(view(3, { year: 2017, genres: ["Action"], titleMask: "A_____ o_ T____" }));
    expect(await screen.findByText("A_____ o_ T____")).toBeInTheDocument();
    expect(screen.getByText("2017")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Pedir pista/ })).not.toBeInTheDocument();
  });

  it("al cerrar la ronda muestra respuesta y puntos antes de seguir", async () => {
    start(view(0));
    const clue = await screen.findByRole("button", { name: /Pedir pista/ });
    const closed = { position: 0, points: 2000, voided: false, view: view(0), solution: { anime: { id: 5, title: "Shingeki", english: null, year: 2013 } } };
    fetchMock.mockResolvedValueOnce(reply(play(view(0, { frames: ["g1"] }), { currentRound: 1, score: 2000, summary: [closed], lastResult: { correct: true, roundClosed: true, points: 2000 } })));
    await userEvent.click(clue);
    expect(await screen.findByText("Shingeki")).toBeInTheDocument();
    expect(screen.getByText("+2.000 pts")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Siguiente ronda" }));
    expect(screen.getByRole("img", { name: "Captura 1" })).toHaveAttribute("src", expect.stringContaining("g1"));
  });
});
