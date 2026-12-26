import { act, renderHook, waitFor } from "@testing-library/react";
import { useGame } from "@/components/games/useGame";

const open = { playId: "p1", game: "anidle", currentRound: 0, totalRounds: 1, finished: false, score: 0, summary: [], round: {}, lastResult: null };
const reply = (body: unknown, status = 200) => ({ ok: status < 400, status, json: async () => body }) as Response;
const fetchMock = jest.fn();
const bodies = () => fetchMock.mock.calls.filter(([url]) => String(url).includes("submit")).map(([, init]) => JSON.parse(init.body));

beforeEach(() => {
  fetchMock.mockReset();
  global.fetch = fetchMock;
});

const ready = async () => {
  fetchMock.mockResolvedValueOnce(reply(open));
  const hook = renderHook(() => useGame("anidle"));
  await waitFor(() => expect(hook.result.current.status).toBe("playing"));
  return hook;
};

describe("useGame", () => {
  it("al reintentar tras un fallo de red usa el mismo requestId", async () => {
    const { result } = await ready();
    fetchMock.mockRejectedValueOnce(new Error("sin red"));
    await act(async () => { expect(await result.current.submit({ animeId: 1 })).toBe(false); });
    expect(result.current.error).toMatch(/conexión/i);

    fetchMock.mockResolvedValueOnce(reply({ ...open, lastResult: { correct: false, roundClosed: false, points: 0 } }));
    await act(async () => { expect(await result.current.submit({ animeId: 1 })).toBe(true); });

    expect(bodies()[1].requestId).toBe(bodies()[0].requestId);
    expect(result.current.error).toBeNull();
  });

  it("dos respuestas distintas llevan requestId distinto", async () => {
    const { result } = await ready();
    fetchMock.mockResolvedValue(reply(open));
    await act(async () => { await result.current.submit({ animeId: 1 }); });
    await act(async () => { await result.current.submit({ animeId: 2 }); });
    expect(bodies()[1].requestId).not.toBe(bodies()[0].requestId);
  });

  it("ignora un segundo envío mientras hay uno en curso", async () => {
    const { result } = await ready();
    let finish: (r: Response) => void = () => {};
    fetchMock.mockReturnValueOnce(new Promise((r) => { finish = r; }));
    await act(async () => {
      const first = result.current.submit({ animeId: 1 });
      expect(await result.current.submit({ animeId: 1 })).toBe(false);
      finish(reply(open));
      await first;
    });
    expect(bodies()).toHaveLength(1);
  });

  it("muestra el mensaje del servidor si la respuesta no vale", async () => {
    const { result } = await ready();
    fetchMock.mockResolvedValueOnce(reply({ error: "Ya probaste ese anime" }, 400));
    await act(async () => { await result.current.submit({ animeId: 1 }); });
    expect(result.current.error).toBe("Ya probaste ese anime");
    expect(result.current.status).toBe("playing");
  });

  it("avisa cuando el juego no está disponible", async () => {
    fetchMock.mockResolvedValueOnce(reply({ error: "x" }, 409));
    const { result } = renderHook(() => useGame("escena"));
    await waitFor(() => expect(result.current.status).toBe("unavailable"));
  });

  it("al cerrar una ronda la muestra antes de seguir", async () => {
    const { result } = await ready();
    const closed = { position: 0, points: 2000, voided: false, view: null, solution: null };
    fetchMock.mockResolvedValueOnce(reply({ ...open, currentRound: 1, totalRounds: 5, summary: [closed], lastResult: { correct: true, roundClosed: true, points: 2000 } }));
    await act(async () => { await result.current.submit({ animeId: 1 }); });
    expect(result.current.reveal).toEqual(closed);
    act(() => result.current.next());
    expect(result.current.reveal).toBeNull();
  });
});
