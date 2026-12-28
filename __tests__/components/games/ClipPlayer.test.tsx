import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ClipPlayer from "@/components/games/openings/ClipPlayer";
import OpeningPlayer from "@/components/games/openings/OpeningPlayer";

const fetchMock = jest.fn();
const play = jest.fn();
const pause = jest.fn();

beforeEach(() => {
  localStorage.clear();
  play.mockReset().mockResolvedValue(undefined);
  pause.mockReset();
  HTMLMediaElement.prototype.play = play;
  HTMLMediaElement.prototype.pause = pause;
  URL.createObjectURL = jest.fn(() => "blob:clip");
  URL.revokeObjectURL = jest.fn();
  global.fetch = fetchMock.mockReset().mockResolvedValue({ ok: true, blob: async () => new Blob(["x"]) });
});

describe("ClipPlayer", () => {
  it("no suena solo: espera a que lo pidan", async () => {
    render(<ClipPlayer token="t1" />);
    const button = await screen.findByRole("button", { name: "Escuchar la canción" });
    expect(fetchMock.mock.calls[0][0]).toBe("/api/games/media/t1");
    expect(play).not.toHaveBeenCalled();
    await userEvent.click(button);
    expect(play).toHaveBeenCalledTimes(1);
  });

  it("al desmontarse corta el sonido y libera la memoria", async () => {
    const { unmount } = render(<ClipPlayer token="t1" />);
    await screen.findByRole("button", { name: /Escuchar/ });
    unmount();
    expect(pause).toHaveBeenCalled();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:clip");
  });

  it("recuerda el volumen", async () => {
    localStorage.setItem("game-volume", "0.3");
    render(<ClipPlayer token="t1" />);
    expect(await screen.findByRole("slider", { name: "Volumen" })).toHaveValue("0.3");
  });

  it("si no carga, permite reintentar", async () => {
    fetchMock.mockResolvedValueOnce({ ok: false });
    render(<ClipPlayer token="t1" />);
    await userEvent.click(await screen.findByRole("button", { name: "Reintentar" }));
    expect(await screen.findByRole("button", { name: /Escuchar/ })).toBeEnabled();
    await act(async () => {});
  });

  it("al pausar y seguir no vuelve al principio", async () => {
    const { container } = render(<ClipPlayer token="t1" />);
    const audio = container.querySelector("audio")!;
    await userEvent.click(await screen.findByRole("button", { name: "Escuchar la canción" }));
    audio.currentTime = 40;
    fireEvent.play(audio);
    await userEvent.click(screen.getByRole("button", { name: "Pausar" }));
    fireEvent.pause(audio);
    await userEvent.click(screen.getByRole("button", { name: "Escuchar la canción" }));
    expect(audio.currentTime).toBe(40);
  });

  it("si el video no carga, deja la canción", async () => {
    fetchMock.mockImplementation(async (url: string) => ({ ok: url.endsWith("c1"), blob: async () => new Blob(["x"]) }));
    render(<OpeningPlayer clip="c1" video="v1" blurred />);
    expect(screen.getByLabelText("Video difuminado")).toBeInTheDocument();
    expect(await screen.findByText("No cargó el video")).toBeInTheDocument();
    expect(await screen.findByRole("button", { name: "Escuchar la canción" })).toBeEnabled();
  });
});
