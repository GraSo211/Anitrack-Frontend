import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CharactersGame from "@/components/games/characters/CharactersGame";

jest.mock("@/components/general-components/useSession", () => ({ useSession: () => "anonymous" }));

const open = {
  playId: "p1", game: "personajes", day: "2026-12-25", currentRound: 0, totalRounds: 4, finished: false, score: 0, difficulty: "EASY",
  summary: [], lastResult: null, round: { portraits: ["t1", "t2", "t3", "t4"] },
};
const anime = { id: 9, title: "Shingeki no Kyojin", english: null, year: 2013 };
const closed = {
  position: 0, points: 400, voided: false, view: open.round,
  solution: { characters: ["Levi", "Eren", "Mikasa", "Armin"].map((name, i) => ({ name, anime, nameCorrect: i === 0, animeCorrect: false, points: i === 0 ? 400 : 0 })) },
};
const fetchMock = jest.fn();
const reply = (body: unknown, status = 200) => ({ ok: status < 400, status, json: async () => body }) as Response;

beforeEach(() => {
  window.scrollTo = jest.fn();
  global.fetch = fetchMock.mockReset().mockResolvedValueOnce(reply(open));
});

describe("CharactersGame", () => {
  it("envía los cuatro personajes, con campos vacíos permitidos, y muestra las respuestas", async () => {
    render(<CharactersGame />);
    await userEvent.type((await screen.findAllByLabelText("Nombre"))[0], "levi");
    expect(screen.getAllByRole("img").map((i) => i.getAttribute("alt"))).toEqual(["Personaje 1", "Personaje 2", "Personaje 3", "Personaje 4"]);
    fetchMock.mockResolvedValueOnce(reply({ ...open, currentRound: 1, score: 400, round: { portraits: ["t5", "t6", "t7", "t8"] }, summary: [closed], lastResult: { correct: false, roundClosed: true, points: 400 } }));
    await userEvent.click(screen.getByRole("button", { name: "Responder" }));

    const body = JSON.parse(fetchMock.mock.calls[1][1].body);
    expect(body.characters).toEqual([{ name: "levi", animeId: null }, ...Array(3).fill({ name: "", animeId: null })]);
    const first = (await screen.findAllByRole("listitem"))[0];
    expect(first).toHaveTextContent("Levi");
    expect(first).toHaveTextContent("Shingeki no Kyojin");
    expect(first).toHaveTextContent("400");

    await userEvent.click(screen.getByRole("button", { name: "Siguiente ronda" }));
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0 });
    expect(screen.getAllByLabelText("Nombre")[0]).toHaveValue("");
    expect(within(screen.getAllByRole("listitem")[0]).getByRole("img")).toHaveAttribute("src", expect.stringContaining("t5"));
  });

  it("Enter en un campo nunca envía la ronda", async () => {
    render(<CharactersGame />);
    const [name] = await screen.findAllByLabelText("Nombre");
    const [picker] = screen.getAllByRole("combobox", { name: "Anime" });
    fetchMock.mockResolvedValue(reply([anime]));
    await userEvent.type(name, "levi{Enter}");
    await userEvent.type(picker, "{Enter}shin{Enter}");
    await userEvent.click(await screen.findByRole("option"));
    await userEvent.type(picker, "{Enter}");
    expect(fetchMock.mock.calls.filter(([url]) => String(url).includes("submit"))).toHaveLength(0);
  });

  it("sugiere nombres al escribir y también acepta texto libre", async () => {
    render(<CharactersGame />);
    const [first, second] = await screen.findAllByRole("combobox", { name: "Nombre" });
    fetchMock.mockImplementation(async (url: string) => reply(url.includes("/characters?q=tats") ? ["Tatsumaki", "Tatsuya Shiba"] : []));
    await userEvent.type(first, "tats");
    await userEvent.click(await screen.findByRole("option", { name: "Tatsumaki" }));
    expect(first).toHaveValue("Tatsumaki");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    await userEvent.type(second, "alguien");
    await waitFor(() => expect(fetchMock).toHaveBeenLastCalledWith("/api/games/characters?q=alguien", expect.anything()));
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(second).toHaveValue("alguien");
  });

  it("conserva lo escrito si falla la conexión", async () => {
    render(<CharactersGame />);
    const name = (await screen.findAllByLabelText("Nombre"))[0];
    await userEvent.type(name, "levi");
    fetchMock.mockRejectedValueOnce(new Error("sin red"));
    await userEvent.click(screen.getByRole("button", { name: "Responder" }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(/conexión/i));
    expect(name).toHaveValue("levi");
    await act(async () => {});
  });
});
