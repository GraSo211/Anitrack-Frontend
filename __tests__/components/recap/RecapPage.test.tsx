import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { getRecapMedia, saveRecap } from "@/actions/user/recap";
import RecapPage from "@/components/recap/RecapPage";
import type { Recap, RecapOption, RecapView } from "@/types/user/Recap";

jest.mock("@/actions/user/recap", () => ({ saveRecap: jest.fn(), getRecapMedia: jest.fn() }));

const option = (id: number, title: string, reason: RecapOption["reason"], selected = reason === "SURE"): RecapOption =>
  ({ id, title, cover: null, score: 0, reason, selected });
const options = [option(1, "Frieren", "SURE"), option(2, "Trigun", "MAYBE"), option(3, "Bleach", "OTHER"), option(4, "Naruto", "OTHER")];
const title = (id: number, name: string, score = 9) => ({ id, title: name, cover: null, score, episodes: 24, minutes: 576 });
const recap: Recap = {
  animes: 32, episodes: 407, minutes: 9720,
  genres: [{ name: "Fantasy", count: 12 }, { name: "Drama", count: 1 }],
  studio: { name: "Bones", count: 3, animes: [title(1, "Frieren")] },
  topRated: [title(1, "Frieren", 10), title(2, "Trigun")],
  longest: title(5, "Monster"),
  scores: { mine: 8.2, community: 7.6, count: 20 },
  games: { played: 14, bestStreak: 5, anidlesSolved: 1, favorite: "anidle" },
};
const view: RecapView = { year: 2026, username: "Graso", options, recap: null };
const confirmed: RecapView = { ...view, recap };

const box = (name: string) => screen.getByRole("checkbox", { name });
const slides = () => screen.getAllByRole("group").filter((group) => group.getAttribute("aria-roledescription") === "tarjeta");

describe("RecapPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.matchMedia = jest.fn().mockReturnValue({ matches: true }) as never;
    (getRecapMedia as jest.Mock).mockResolvedValue({ banners: {}, tracks: {} });
    global.fetch = jest.fn().mockResolvedValue({ ok: true, blob: async () => new Blob(["x"], { type: "image/jpeg" }) }) as jest.Mock;
    URL.createObjectURL = jest.fn(() => "blob:recap");
    URL.revokeObjectURL = jest.fn();
  });

  const pick = () => fireEvent.click(screen.getByRole("button", { name: "Elegir animes" }));

  it("abre directo en las tarjetas, sin pedir nada", async () => {
    render(<RecapPage view={confirmed} />);
    expect(screen.getByRole("heading", { name: "Tu 2026 en anime" })).toBeInTheDocument();
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    await waitFor(() => expect(getRecapMedia).toHaveBeenCalledWith([2, 5, 1]));
  });

  it("sin animes del año lo dice y deja elegirlos: seguros marcados, dudosos no", async () => {
    render(<RecapPage view={view} />);
    pick();
    expect(box("Frieren")).toBeChecked();
    expect(box("Trigun")).not.toBeChecked();
    expect(screen.queryByRole("checkbox", { name: "Bleach" })).not.toBeInTheDocument();

    fireEvent.click(box("Trigun"));
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "blea" } });
    fireEvent.click(box("Bleach"));
    (saveRecap as jest.Mock).mockResolvedValue(confirmed);
    fireEvent.click(screen.getByRole("button", { name: "Ver mi recap con 3 animes" }));

    expect(await screen.findByRole("heading", { name: "Tu 2026 en anime" })).toBeInTheDocument();
    expect(saveRecap).toHaveBeenCalledWith(2026, [1, 2, 3]);
  });

  it("lo que se agrega buscando sigue a la vista al borrar la busqueda", () => {
    render(<RecapPage view={view} />);
    pick();
    const search = screen.getByRole("searchbox");
    fireEvent.change(search, { target: { value: "blea" } });
    fireEvent.click(box("Bleach"));
    fireEvent.change(search, { target: { value: "" } });
    expect(box("Bleach")).toBeChecked();
  });

  it("no deja seguir sin animes y avisa si no se pudo guardar", async () => {
    render(<RecapPage view={view} />);
    pick();
    fireEvent.click(box("Frieren"));
    expect(screen.getByRole("button", { name: /Ver mi recap/ })).toBeDisabled();
    fireEvent.click(box("Frieren"));
    (saveRecap as jest.Mock).mockRejectedValue(new Error("down"));
    fireEvent.click(screen.getByRole("button", { name: "Ver mi recap con 1 anime" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo guardar");
    expect(box("Frieren")).toBeChecked();
  });

  it("muestra los datos del año", () => {
    render(<RecapPage view={confirmed} />);
    expect(slides()).toHaveLength(9);
    const text = screen.getByRole("region", { name: "Recap 2026" }).textContent;
    for (const part of ["32", "407", "162 horas", "más de 6 días", "Fantasy", "Bones", "Monster", "8,2", "7,6", "Puntuaste más alto", "14", "1 Anidle resuelto"]) {
      expect(text).toContain(part);
    }
  });

  it("saltea las tarjetas sin datos", () => {
    render(<RecapPage view={{ ...confirmed, recap: { ...recap, genres: [], studio: null, topRated: [], longest: null, scores: null, games: null } }} />);
    expect(slides()).toHaveLength(3);
  });

  it("avanza, retrocede y al final ofrece compartir la imagen", async () => {
    const scrollTo = jest.fn();
    Element.prototype.scrollTo = scrollTo;
    render(<RecapPage view={confirmed} />);
    expect(screen.getByRole("button", { name: "Tarjeta anterior" })).toBeDisabled();
    expect(fetch).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Tarjeta siguiente" }));
    screen.getByRole("button", { name: "Tarjeta anterior" }).focus();
    fireEvent.click(screen.getByRole("button", { name: "Tarjeta anterior" }));
    expect(screen.getByRole("button", { name: "Tarjeta siguiente" })).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Tarjeta siguiente" }));
    expect(screen.getByRole("button", { name: "Ir a la tarjeta 2" })).toHaveAttribute("aria-current", "true");
    expect(scrollTo).toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Ir a la tarjeta 9" }));
    expect(screen.getByRole("button", { name: "Tarjeta siguiente" })).toBeDisabled();
    const download = await screen.findByRole("link", { name: "Descargar imagen" });
    expect(download).toHaveAttribute("download", "anitrack-recap-2026.jpg");
    expect(fetch).toHaveBeenCalledWith("/recap/2026/imagen", expect.anything());
  });

  it("si la imagen falla se puede reintentar", async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({ ok: false });
    render(<RecapPage view={confirmed} />);
    fireEvent.click(screen.getByRole("button", { name: "Ir a la tarjeta 9" }));
    fireEvent.click(await screen.findByRole("button", { name: "Reintentar" }));
    expect(await screen.findByRole("link", { name: "Descargar imagen" })).toBeInTheDocument();
  });

  it("se pueden cambiar los animes y cancelar", async () => {
    render(<RecapPage view={confirmed} />);
    fireEvent.click(within(slides()[8]).getByRole("button", { name: "Cambiar mis animes" }));
    expect(box("Frieren")).toBeChecked();
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    await waitFor(() => expect(slides()).toHaveLength(9));
  });

  describe("musica", () => {
    const started: string[] = [];
    const contexts: { state: string; resume: jest.Mock; suspend: jest.Mock }[] = [];
    beforeEach(() => {
      started.length = 0;
      contexts.length = 0;
      const param = () => ({ value: 0, setValueAtTime: jest.fn(), linearRampToValueAtTime: jest.fn(), cancelScheduledValues: jest.fn() });
      (window as unknown as { AudioContext: unknown }).AudioContext = jest.fn(() => {
        const context = {
          state: "running", currentTime: 0, destination: {},
          resume: jest.fn().mockResolvedValue(undefined), suspend: jest.fn().mockResolvedValue(undefined), close: jest.fn().mockResolvedValue(undefined),
          decodeAudioData: jest.fn(async (data: unknown) => data),
          createGain: () => ({ gain: param(), connect: jest.fn(), disconnect: jest.fn() }),
          createBufferSource: () => ({ buffer: null as unknown, loop: false, connect: jest.fn(), stop: jest.fn(), start() { started.push(this.buffer as string); } }),
        };
        contexts.push(context);
        return context;
      });
      (fetch as jest.Mock).mockImplementation(async (url: string) => ({ ok: true, arrayBuffer: async () => url, blob: async () => new Blob(["x"]) }));
      (getRecapMedia as jest.Mock).mockResolvedValue({
        banners: { 1: "https://s4.anilist.co/b1.jpg" },
        tracks: { 1: { song: "Yuusha", artist: "YOASOBI", token: "t1" }, 5: { song: "Grain", artist: null, token: "t5" } },
      });
    });
    afterEach(() => {
      delete (window as unknown as { AudioContext?: unknown }).AudioContext;
    });

    it("no suena hasta que se empieza con musica, y cambia con la tarjeta", async () => {
      render(<RecapPage view={confirmed} />);
      await waitFor(() => expect(getRecapMedia).toHaveBeenCalled());
      expect(contexts).toHaveLength(0);

      fireEvent.click(screen.getByRole("button", { name: "Empezar" }));
      await waitFor(() => expect(started.length).toBe(1));
      fireEvent.click(screen.getByRole("button", { name: "Ir a la tarjeta 6" }));
      await waitFor(() => expect(started.at(-1)).toBe("/api/games/media/t5"));
      expect(await screen.findByText("Grain")).toBeInTheDocument();
      expect(contexts).toHaveLength(1);

      fireEvent.click(screen.getByRole("button", { name: "Silenciar" }));
      expect(screen.getByRole("button", { name: "Activar música" })).toBeInTheDocument();
      expect(screen.queryByText("Grain")).not.toBeInTheDocument();
    });

    it("baja el primer tema antes del toque y no pierde el que venia en camino", async () => {
      const arrive: Record<string, () => void> = {};
      (fetch as jest.Mock).mockImplementation((url: string) => new Promise((resolve) => {
        arrive[url] = () => resolve({ ok: true, arrayBuffer: async () => url });
      }));
      render(<RecapPage view={confirmed} />);
      await waitFor(() => expect(Object.keys(arrive)).toHaveLength(1));
      const [first] = Object.keys(arrive);

      fireEvent.click(screen.getByRole("button", { name: "Empezar" }));
      expect(await screen.findByText("Cargando música…")).toBeInTheDocument();
      fireEvent.click(screen.getByRole("button", { name: "Ir a la tarjeta 5" }));
      await waitFor(() => expect(Object.keys(arrive)).toHaveLength(2));
      const other = Object.keys(arrive)[1];
      arrive[first]();
      await waitFor(() => expect(started).toEqual([first]));
      expect(screen.queryByText("Cargando música…")).not.toBeInTheDocument();
      arrive[other]();
      await waitFor(() => expect(started).toEqual([first, other]));
    });

    it("se puede empezar sin musica", async () => {
      render(<RecapPage view={confirmed} />);
      fireEvent.click(await screen.findByRole("button", { name: "Empezar sin música" }));
      expect(screen.getByRole("button", { name: "Ir a la tarjeta 2" })).toHaveAttribute("aria-current", "true");
      expect(contexts).toHaveLength(0);
    });

    it("si no hay openings no ofrece musica", async () => {
      (getRecapMedia as jest.Mock).mockRejectedValue(new Error("down"));
      render(<RecapPage view={confirmed} />);
      await waitFor(() => expect(screen.queryByRole("button", { name: "Empezar sin música" })).not.toBeInTheDocument());
      expect(screen.getByRole("button", { name: "Empezar" })).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Activar música" })).not.toBeInTheDocument();
    });
  });
});
