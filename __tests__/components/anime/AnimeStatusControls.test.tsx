import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AnimeStatusProvider, useAnimeStatus } from "@/components/anime/right-section/AnimeStatusContext";
import AnimeStatusControls from "@/components/anime/right-section/AnimeStatusControls";
import { modifyAnimeToList } from "@/actions/anime-list/modifyAnimeToList";
import { removeAnimeFromList } from "@/actions/anime-list/removeAnimeFromList";
import { addAnimeToList } from "@/actions/anime-list/addAnimeToList";
import { localToday } from "@/utils/autoDates";
import { consumeListChanged } from "@/utils/listFreshness";
import type { AnimeStatus } from "@/types/anime/Anime";

jest.mock("@/actions/anime-list/getMyAnimeStatus", () => ({ getMyAnimeStatus: jest.fn() }));
jest.mock("@/actions/anime-list/addAnimeToList", () => ({ addAnimeToList: jest.fn() }));
jest.mock("@/actions/anime-list/modifyAnimeToList", () => ({ modifyAnimeToList: jest.fn() }));
jest.mock("@/actions/anime-list/removeAnimeFromList", () => ({ removeAnimeFromList: jest.fn() }));

const modify = modifyAnimeToList as jest.Mock;
const remove = removeAnimeFromList as jest.Mock;

const watching: AnimeStatus = { status: "watching", score: 7, numEpisodes: 3, rewatching: false, timesRewatched: 0, comments: "", startDate: null, finishDate: null };

function Episode({ n }: { n: number }) {
  const { toggleEpisode } = useAnimeStatus();
  return <button onClick={() => toggleEpisode(n)}>episodio {n}</button>;
}

const renderControls = (changes: Partial<AnimeStatus> = {}) => {
  const animeStatus = { ...watching, ...changes };
  return render(
    <AnimeStatusProvider id={100} episodes={12} isAuthenticated animeStatus={animeStatus}>
      <AnimeStatusControls />
      <Episode n={4} />
      <Episode n={5} />
    </AnimeStatusProvider>,
  );
};

const score = () => screen.getByLabelText("Puntuación");
const status = () => screen.getByLabelText("Estado del anime");
const episodes = () => screen.getByLabelText("Episodios vistos");

describe("AnimeStatusControls", () => {
  beforeEach(() => {
    modify.mockReset().mockResolvedValue({});
    remove.mockReset().mockResolvedValue(true);
  });

  it("cambiar el puntaje manda solo el puntaje", async () => {
    renderControls();
    fireEvent.change(score(), { target: { value: "9" } });
    await waitFor(() => expect(score()).toBeEnabled());
    expect(modify.mock.calls).toEqual([[100, { score: 9 }]]);
    expect(score()).toHaveValue("9");
  });

  it("completar marca todos los episodios", async () => {
    renderControls();
    fireEvent.change(status(), { target: { value: "completed" } });
    await waitFor(() => expect(status()).toBeEnabled());
    expect(modify).toHaveBeenCalledWith(100, { status: "completed", numEpisodes: 12, finishDate: localToday() });
    expect(episodes()).toHaveValue(12);
    expect(screen.getByLabelText("Fecha de fin")).toHaveValue(localToday());
  });

  it("completar durante un rewatch no toca los episodios", async () => {
    renderControls({ rewatching: true });
    fireEvent.change(status(), { target: { value: "completed" } });
    await waitFor(() => expect(status()).toBeEnabled());
    expect(modify).toHaveBeenCalledWith(100, { status: "completed" });
  });

  it.each([["rechaza el cambio", () => Promise.resolve(null)], ["se corta la conexion", () => Promise.reject(new Error("down"))]])(
    "si %s vuelve al valor anterior y avisa",
    async (_, answer) => {
      modify.mockImplementation(answer);
      renderControls();
      fireEvent.change(status(), { target: { value: "completed" } });
      expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo guardar. Intentá de nuevo.");
      expect(status()).toHaveValue("watching");
      expect(episodes()).toHaveValue(3);
    },
  );

  it("dos cambios seguidos se guardan en orden y un fallo no pisa al otro", async () => {
    let failFirst: (v: null) => void = () => {};
    modify.mockReturnValueOnce(new Promise((r) => { failFirst = r; }));
    renderControls();
    fireEvent.click(screen.getByText("episodio 4"));
    fireEvent.click(screen.getByText("episodio 5"));
    await waitFor(() => expect(modify).toHaveBeenCalledTimes(1));
    await act(async () => failFirst(null));
    await waitFor(() => expect(episodes()).toBeEnabled());
    expect(modify.mock.calls).toEqual([[100, { numEpisodes: 4 }], [100, { numEpisodes: 5 }]]);
    expect(episodes()).toHaveValue(5);
  });

  it("quitar pide confirmacion y vuelve a ofrecer agregarlo", async () => {
    renderControls();
    fireEvent.click(screen.getByRole("button", { name: "Quitar de la lista" }));
    expect(screen.getByText("¿Quitarlo? Se borran tu progreso y tu puntaje")).toBeInTheDocument();
    expect(remove).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Quitar" }));
    expect(await screen.findByRole("button", { name: "Agregar a la lista" })).toBeInTheDocument();
    expect(remove).toHaveBeenCalledWith(100);
  });

  it("cancelar no quita nada", () => {
    renderControls();
    fireEvent.click(screen.getByRole("button", { name: "Quitar de la lista" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(screen.getByRole("button", { name: "Quitar de la lista" })).toBeInTheDocument();
    expect(remove).not.toHaveBeenCalled();
  });

  it("si no se pudo quitar sigue en la lista y avisa", async () => {
    remove.mockResolvedValue(false);
    renderControls();
    fireEvent.click(screen.getByRole("button", { name: "Quitar de la lista" }));
    fireEvent.click(screen.getByRole("button", { name: "Quitar" }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(status()).toHaveValue("watching");
  });

  it("empezar un rewatch reinicia los episodios", async () => {
    renderControls({ status: "completed", numEpisodes: 12 });
    fireEvent.click(screen.getByRole("switch", { name: "Viéndolo de nuevo" }));
    await waitFor(() => expect(status()).toBeEnabled());
    expect(modify).toHaveBeenCalledWith(100, { status: "completed", rewatching: true, numEpisodes: 0 });
  });

  it("dejar el rewatch vuelve a marcar todo como visto", async () => {
    renderControls({ status: "completed", numEpisodes: 4, rewatching: true });
    fireEvent.click(screen.getByRole("switch", { name: "Viéndolo de nuevo" }));
    await waitFor(() => expect(status()).toBeEnabled());
    expect(modify).toHaveBeenCalledWith(100, { rewatching: false, numEpisodes: 12 });
  });

  it("el rewatch solo se ofrece si el anime esta completado", () => {
    renderControls();
    expect(screen.queryByRole("switch", { name: "Viéndolo de nuevo" })).not.toBeInTheDocument();
  });

  it("cambia la cantidad de veces que lo volvio a ver", async () => {
    renderControls({ status: "completed", numEpisodes: 12, timesRewatched: 1 });
    const times = screen.getByLabelText("Veces que lo volviste a ver");
    fireEvent.change(times, { target: { value: "2" } });
    fireEvent.blur(times);
    await waitFor(() => expect(modify).toHaveBeenCalledWith(100, { timesRewatched: 2 }));
    await waitFor(() => expect(status()).toBeEnabled());
  });

  it("las notas se guardan con el boton y se pueden vaciar", async () => {
    renderControls({ comments: "vieja" });
    const notes = screen.getByLabelText("Notas");
    expect(notes).toHaveValue("vieja");
    fireEvent.change(notes, { target: { value: "" } });
    expect(modify).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Guardar notas" }));
    await waitFor(() => expect(status()).toBeEnabled());
    expect(modify).toHaveBeenCalledWith(100, { comments: "" });
  });

  it("si fallan las notas no se pierde lo escrito", async () => {
    modify.mockResolvedValue(null);
    renderControls({ comments: "vieja" });
    fireEvent.change(screen.getByLabelText("Notas"), { target: { value: "nueva" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar notas" }));
    await screen.findByRole("alert");
    expect(screen.getByLabelText("Notas")).toHaveValue("nueva");
  });

  it("tocar un episodio mientras se quita no lo vuelve a agregar", async () => {
    let finish: (v: boolean) => void = () => {};
    remove.mockReturnValue(new Promise((r) => { finish = r; }));
    renderControls();
    fireEvent.click(screen.getByRole("button", { name: "Quitar de la lista" }));
    fireEvent.click(screen.getByRole("button", { name: "Quitar" }));
    fireEvent.click(screen.getByText("episodio 5"));
    await act(async () => finish(true));
    expect(await screen.findByRole("button", { name: "Agregar a la lista" })).toBeInTheDocument();
    expect(modify).not.toHaveBeenCalled();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("un cambio guardado avisa que la lista quedo vieja", async () => {
    consumeListChanged();
    renderControls();
    fireEvent.change(score(), { target: { value: "9" } });
    await waitFor(() => expect(score()).toBeEnabled());
    expect(consumeListChanged()).toBe(true);
  });

  const setDate = (label: string, value: string) => {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
    fireEvent.blur(screen.getByLabelText(label));
  };
  const saves = async () => waitFor(() => expect(status()).toBeEnabled());

  it("cambiar una fecha manda solo esa fecha", async () => {
    renderControls({ startDate: "2026-01-01" });
    setDate("Fecha de fin", "2026-02-01");
    await saves();
    expect(modify.mock.calls).toEqual([[100, { finishDate: "2026-02-01" }]]);
    expect(screen.getByLabelText("Fecha de fin")).toHaveValue("2026-02-01");
  });

  it("vaciar una fecha la borra", async () => {
    renderControls({ startDate: "2026-01-01" });
    setDate("Fecha de inicio", "");
    await saves();
    expect(modify.mock.calls).toEqual([[100, { startDate: "" }]]);
  });

  it("salir de una fecha a medio escribir no la borra", () => {
    renderControls({ startDate: "2026-01-01" });
    const input = screen.getByLabelText("Fecha de inicio");
    fireEvent.change(input, { target: { value: "" } });
    Object.defineProperty(input, "validity", { value: { badInput: true }, configurable: true });
    fireEvent.blur(input);
    expect(modify).not.toHaveBeenCalled();
    expect(input).toHaveValue("2026-01-01");
  });

  it("no guarda un fin anterior al inicio, y corregir el otro extremo guarda los dos", async () => {
    renderControls({ startDate: "2025-01-01", finishDate: "2025-02-01" });
    setDate("Fecha de inicio", "2026-01-01");
    expect(screen.getByRole("alert")).toHaveTextContent("La fecha de fin no puede ser anterior a la de inicio");
    expect(modify).not.toHaveBeenCalled();
    setDate("Fecha de fin", "2026-02-01");
    await saves();
    expect(modify.mock.calls).toEqual([[100, { startDate: "2026-01-01", finishDate: "2026-02-01" }]]);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("no guarda una fecha futura", () => {
    renderControls();
    setDate("Fecha de inicio", "2999-01-01");
    expect(screen.getByRole("alert")).toHaveTextContent("La fecha no puede ser futura");
    expect(modify).not.toHaveBeenCalled();
  });

  it("una fecha parcial de MyAnimeList se muestra y no se pisa", () => {
    renderControls({ startDate: "2017-10" });
    expect(screen.getByText("Guardada como 2017-10")).toBeInTheDocument();
    fireEvent.blur(screen.getByLabelText("Fecha de inicio"));
    expect(modify).not.toHaveBeenCalled();
  });

  const add = async (added: Partial<AnimeStatus>) => {
    (addAnimeToList as jest.Mock).mockResolvedValue({ ...watching, numEpisodes: 0, ...added });
    renderControls({ status: null });
    fireEvent.click(screen.getByRole("button", { name: "Agregar a la lista" }));
    await screen.findByLabelText("Estado del anime");
    await saves();
  };

  it("si al agregarlo queda en viendo pone la fecha de inicio", async () => {
    await add({ status: "watching" });
    expect(modify.mock.calls).toEqual([[100, { startDate: localToday() }]]);
    expect(screen.getByLabelText("Fecha de inicio")).toHaveValue(localToday());
  });

  it("agregarlo como pendiente no pone fechas, y pasarlo a viendo si", async () => {
    await add({ status: "plan_to_watch" });
    expect(modify).not.toHaveBeenCalled();
    fireEvent.change(status(), { target: { value: "watching" } });
    await saves();
    expect(modify).toHaveBeenCalledWith(100, { status: "watching", startDate: localToday() });
  });
});
