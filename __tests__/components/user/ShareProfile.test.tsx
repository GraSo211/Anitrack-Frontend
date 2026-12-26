import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import ShareProfile from "@/components/user/ShareProfile";

const API = "https://api.test/api/v1/profile";
const fetchMock = jest.fn();
const answer = (body: unknown, ok = true) => ({ ok, status: ok ? 200 : 500, json: async () => body });
const main = () => screen.getByRole("switch", { name: "Compartir mi perfil" });

describe("ShareProfile", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.NEXT_PUBLIC_BACKEND_URL = "https://api.test";
    global.fetch = fetchMock;
    fetchMock.mockReset();
    fetchMock.mockResolvedValueOnce(answer({ username: "Graso", enabled: false, showGames: true }));
  });

  it("empieza apagado y sin enlace", async () => {
    render(<ShareProfile />);
    await waitFor(() => expect(main()).toHaveAttribute("aria-checked", "false"));
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.queryByRole("switch", { name: "Mostrar mis juegos" })).not.toBeInTheDocument();
  });

  it("al activarlo muestra el enlace y deja ocultar los juegos", async () => {
    render(<ShareProfile />);
    await waitFor(() => expect(main()).toBeEnabled());
    fetchMock.mockResolvedValueOnce(answer({ username: "Graso", enabled: true, showGames: true }));
    fireEvent.click(main());
    expect(await screen.findByRole("link", { name: "Ver mi perfil público" })).toHaveAttribute("href", "/u/Graso");
    expect(fetchMock).toHaveBeenLastCalledWith(API, expect.objectContaining({ method: "PUT", credentials: "include", body: JSON.stringify({ showGames: true }) }));

    fetchMock.mockResolvedValueOnce(answer({ username: "Graso", enabled: true, showGames: false }));
    fireEvent.click(screen.getByRole("switch", { name: "Mostrar mis juegos" }));
    await waitFor(() => expect(screen.getByRole("switch", { name: "Mostrar mis juegos" })).toHaveAttribute("aria-checked", "false"));
    expect(fetchMock).toHaveBeenLastCalledWith(API, expect.objectContaining({ body: JSON.stringify({ showGames: false }) }));
  });

  it("al apagarlo quita el enlace", async () => {
    fetchMock.mockReset();
    fetchMock.mockResolvedValueOnce(answer({ username: "Graso", enabled: true, showGames: true }));
    render(<ShareProfile />);
    await screen.findByRole("link");
    fetchMock.mockResolvedValueOnce({ ok: true, status: 204 });
    fireEvent.click(main());
    await waitFor(() => expect(screen.queryByRole("link")).not.toBeInTheDocument());
    expect(fetchMock).toHaveBeenLastCalledWith(API, expect.objectContaining({ method: "DELETE" }));
  });

  it("si falla avisa y no cambia", async () => {
    render(<ShareProfile />);
    await waitFor(() => expect(main()).toBeEnabled());
    fetchMock.mockResolvedValueOnce(answer({}, false));
    fireEvent.click(main());
    expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo guardar");
    expect(main()).toHaveAttribute("aria-checked", "false");
  });

  it("si no puede leer la configuracion no muestra el interruptor como apagado", async () => {
    fetchMock.mockReset();
    fetchMock.mockRejectedValueOnce(new Error("red"));
    render(<ShareProfile />);
    expect(await screen.findByRole("alert")).toHaveTextContent("No pudimos leer");
    expect(screen.queryByRole("switch")).not.toBeInTheDocument();
  });

  it("copia el enlace completo", async () => {
    const writeText = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    fetchMock.mockReset();
    fetchMock.mockResolvedValueOnce(answer({ username: "Graso", enabled: true, showGames: true }));
    render(<ShareProfile />);
    fireEvent.click(await screen.findByRole("button", { name: "Copiar enlace" }));
    expect(await screen.findByText("Enlace copiado")).toBeInTheDocument();
    expect(writeText).toHaveBeenCalledWith("http://localhost/u/Graso");
  });
});
