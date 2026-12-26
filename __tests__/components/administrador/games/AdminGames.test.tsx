import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AdminGames from "@/components/administrador/games/AdminGames";
import { getStock } from "@/actions/admin/games/getStock";
import { getAdminChallenges } from "@/actions/admin/games/getAdminChallenges";
import { replaceRound } from "@/actions/admin/games/replaceRound";

jest.mock("@/components/administrador/games/MaterialReview", () => ({ __esModule: true, default: ({ game }: { game: string }) => <p>revisión {game}</p> }));
jest.mock("@/actions/admin/games/getStock", () => ({ getStock: jest.fn() }));
jest.mock("@/actions/admin/games/getAdminChallenges", () => ({ getAdminChallenges: jest.fn() }));
jest.mock("@/actions/admin/games/replaceRound", () => ({ replaceRound: jest.fn() }));

const round = { id: "r1", position: 0, difficulty: "EASY", automatic: true, voided: false, replaceable: true, view: { frames: ["f1"] }, solution: { anime: { id: 1, title: "Uno", english: null, year: 2020 } } };

beforeEach(() => {
  jest.clearAllMocks();
  (getStock as jest.Mock).mockResolvedValue([{ game: "escena", daysLeft: 3 }, { game: "personajes", daysLeft: 40 }]);
  (getAdminChallenges as jest.Mock).mockResolvedValue([{ game: "escena", rounds: [round, { ...round, id: "r2", position: 1, automatic: false }] }]);
  (replaceRound as jest.Mock).mockResolvedValue({ ok: true });
});

describe("AdminGames", () => {
  it("avisa cuando queda material para menos de una semana", async () => {
    render(<AdminGames />);
    const row = await screen.findByRole("button", { name: /Escena/ });
    expect(row).toHaveTextContent("3 días");
    expect(row).toHaveTextContent("Falta material");
    expect(screen.getByRole("button", { name: /Personajes/ })).not.toHaveTextContent("Falta material");
    await userEvent.click(screen.getByRole("button", { name: /Personajes/ }));
    expect(screen.getByText("revisión personajes")).toBeInTheDocument();
  });

  it("marca las rondas automáticas y permite cambiarlas", async () => {
    render(<AdminGames />);
    const rounds = await screen.findAllByRole("listitem", { name: /Ronda/ });
    expect(rounds[0]).toHaveTextContent("Automática");
    expect(rounds[1]).not.toHaveTextContent("Automática");
    expect(getAdminChallenges).toHaveBeenCalledWith("manana");
    await userEvent.click(within(rounds[0]).getByRole("button", { name: "Cambiar" }));
    expect(replaceRound).toHaveBeenCalledWith("r1");
    expect(getAdminChallenges).toHaveBeenCalledTimes(2);
  });

  it("explica por qué no se pudo cambiar", async () => {
    (replaceRound as jest.Mock).mockResolvedValue({ ok: false, error: "No hay otro material disponible" });
    render(<AdminGames />);
    await userEvent.click((await screen.findAllByRole("button", { name: "Cambiar" }))[0]);
    expect(await screen.findByRole("alert")).toHaveTextContent("No hay otro material disponible");
  });
});
