import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import OpeningGame from "@/components/games/openings/OpeningGame";

jest.mock("@/components/general-components/useSession", () => ({ useSession: () => "anonymous" }));
jest.mock("@/components/games/openings/ClipPlayer", () => ({ __esModule: true, default: ({ token, kind = "audio" }: { token: string; kind?: string }) => <p>{`${kind} ${token}`}</p> }));

const view = { level: 0, pointsAvailable: 2000, guesses: [], year: null, titleMask: null, artist: null, clip: "c1", video: null, blurred: false };
const play = (extra = {}) => ({ playId: "p", game: "openings", day: "2026-12-25", currentRound: 0, totalRounds: 5, finished: false, score: 0, difficulty: "EASY", summary: [], lastResult: null, round: view, ...extra });
const reply = (body: unknown) => ({ ok: true, status: 200, json: async () => body }) as Response;

it("muestra el fragmento y, al cerrar, la canción, el artista y la fuente", async () => {
  const fetchMock = jest.fn().mockResolvedValueOnce(reply(play()));
  global.fetch = fetchMock;
  render(<OpeningGame />);
  expect(await screen.findByText("audio c1")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "AnimeThemes" })).toHaveAttribute("href", "https://animethemes.moe");
  const solution = { anime: { id: 5, title: "Shingeki", english: null, year: 2013 }, song: "Guren no Yumiya", artist: "Linked Horizon", clip: "c1", video: "v2" };
  fetchMock.mockResolvedValueOnce(reply(play({ currentRound: 1, score: 2000, lastResult: { correct: true, roundClosed: true, points: 2000 }, summary: [{ position: 0, points: 2000, voided: false, view, solution }] })));
  await userEvent.click(screen.getByRole("button", { name: /Pedir pista/ }));
  expect(await screen.findByText("video v2")).toBeInTheDocument();
  expect(screen.getByText("Shingeki")).toBeInTheDocument();
  expect(screen.getByText(/Guren no Yumiya/)).toHaveTextContent("Linked Horizon");
});

it("pasa del audio al video difuminado y después al nítido", async () => {
  const fetchMock = jest.fn().mockResolvedValueOnce(reply(play()));
  global.fetch = fetchMock;
  render(<OpeningGame />);
  fetchMock.mockResolvedValueOnce(reply(play({ round: { ...view, level: 1, pointsAvailable: 1000, video: "v1", blurred: true } })));
  await userEvent.click(await screen.findByRole("button", { name: "Pedir pista · pasa a valer 1.000" }));
  expect(await screen.findByText("blurred v1")).toBeInTheDocument();
  expect(screen.queryByText("audio c1")).not.toBeInTheDocument();
  fetchMock.mockResolvedValueOnce(reply(play({ round: { ...view, level: 2, pointsAvailable: 500, video: "v2" } })));
  await userEvent.click(screen.getByRole("button", { name: "Pedir pista · pasa a valer 500" }));
  expect(await screen.findByText("video v2")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /Pedir pista/ })).not.toBeInTheDocument();
});
