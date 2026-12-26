import { useSessionStore } from "@/stores/session";

const REFRESH_URL = "http://localhost:8080/api/v1/auth/refresh";
const fetchMock = jest.fn();

function mockServer(session: { authenticated: boolean; renew: boolean }, refresh?: number | Error) {
  fetchMock.mockImplementation(async (url: string) => {
    if (url === "/api/session") return { ok: true, json: async () => session };
    if (refresh instanceof Error) throw refresh;
    return { ok: refresh === 204, status: refresh };
  });
}

const refreshCalls = () => fetchMock.mock.calls.filter(([url]) => url === REFRESH_URL);

describe("useSessionStore", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    global.fetch = fetchMock;
    useSessionStore.setState({ status: "loading" });
  });

  it("no renueva una sesion reciente", async () => {
    mockServer({ authenticated: true, renew: false });
    await useSessionStore.getState().load();
    expect(refreshCalls()).toHaveLength(0);
    expect(useSessionStore.getState().status).toBe("authenticated");
  });

  it("recupera una sesion vencida", async () => {
    mockServer({ authenticated: false, renew: true }, 204);
    await useSessionStore.getState().load();
    expect(refreshCalls()).toEqual([[REFRESH_URL, { method: "POST", credentials: "include" }]]);
    expect(useSessionStore.getState().status).toBe("authenticated");
  });

  it.each([["un error del servidor", 500], ["un error de red", new Error("down")]])(
    "%s al renovar no cierra una sesion que sirve",
    async (_, failure) => {
      mockServer({ authenticated: true, renew: true }, failure);
      await useSessionStore.getState().load();
      expect(refreshCalls()).toHaveLength(1);
      expect(useSessionStore.getState().status).toBe("authenticated");
    },
  );

  it("queda anonima si la sesion vencida no se puede renovar", async () => {
    mockServer({ authenticated: false, renew: true }, 401);
    await useSessionStore.getState().load();
    expect(refreshCalls()).toHaveLength(1);
    expect(useSessionStore.getState().status).toBe("anonymous");
  });

  it("dos cargas simultaneas renuevan una sola vez", async () => {
    mockServer({ authenticated: true, renew: true }, 204);
    await Promise.all([useSessionStore.getState().load(), useSessionStore.getState().load()]);
    expect(refreshCalls()).toHaveLength(1);
  });

  it("si otra pestaña ya renovo no vuelve a usar el token viejo", async () => {
    const request = jest.fn((_name: string, run: () => Promise<unknown>) => run());
    Object.defineProperty(navigator, "locks", { value: { request }, configurable: true });
    let sessions = 0;
    fetchMock.mockImplementation(async () => ({ ok: true, json: async () => ({ authenticated: true, renew: sessions++ === 0 }) }));
    await useSessionStore.getState().load();
    Reflect.deleteProperty(navigator, "locks");
    expect(request).toHaveBeenCalledWith("session-renew", expect.any(Function));
    expect(refreshCalls()).toHaveLength(0);
    expect(useSessionStore.getState().status).toBe("authenticated");
  });
});
