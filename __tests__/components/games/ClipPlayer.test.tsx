import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ClipPlayer from "@/components/games/openings/ClipPlayer";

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
    render(<ClipPlayer token="t1" seconds={3} />);
    const button = await screen.findByRole("button", { name: "Escuchar 3 segundos" });
    expect(fetchMock.mock.calls[0][0]).toBe("/api/games/media/t1");
    expect(play).not.toHaveBeenCalled();
    await userEvent.click(button);
    expect(play).toHaveBeenCalledTimes(1);
  });

  it("al desmontarse corta el sonido y libera la memoria", async () => {
    const { unmount } = render(<ClipPlayer token="t1" seconds={3} />);
    await screen.findByRole("button", { name: /Escuchar/ });
    unmount();
    expect(pause).toHaveBeenCalled();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:clip");
  });

  it("recuerda el volumen", async () => {
    localStorage.setItem("game-volume", "0.3");
    render(<ClipPlayer token="t1" seconds={3} />);
    expect(await screen.findByRole("slider", { name: "Volumen" })).toHaveValue("0.3");
  });

  it("si no carga, permite reintentar", async () => {
    fetchMock.mockResolvedValueOnce({ ok: false });
    render(<ClipPlayer token="t1" seconds={3} />);
    await userEvent.click(await screen.findByRole("button", { name: "Reintentar" }));
    expect(await screen.findByRole("button", { name: /Escuchar/ })).toBeEnabled();
    await act(async () => {});
  });
});
