import { getPublicProfile } from "@/actions/user/getPublicProfile";

const fetchMock = jest.fn();

describe("getPublicProfile", () => {
  beforeEach(() => {
    process.env.BACKEND_URL = "https://api.test";
    global.fetch = fetchMock;
    fetchMock.mockReset();
  });

  it("siempre pregunta de nuevo, para que apagarlo tenga efecto enseguida", async () => {
    fetchMock.mockResolvedValue({ ok: true, status: 200, json: async () => ({ username: "Graso" }) });
    expect(await getPublicProfile("Graso")).toEqual({ username: "Graso" });
    expect(fetchMock).toHaveBeenCalledWith("https://api.test/api/v1/profiles/Graso", expect.objectContaining({ cache: "no-store" }));
  });

  it("null si no existe", async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 404 });
    expect(await getPublicProfile("nadie")).toBeNull();
  });

  it("un nombre imposible no llega al backend", async () => {
    expect(await getPublicProfile("../users/me")).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("una falla no se confunde con que no exista", async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 503 });
    await expect(getPublicProfile("Graso")).rejects.toThrow();
  });
});
