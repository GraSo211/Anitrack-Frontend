import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { EnrichedAnimeItem } from "@/actions/anime-list/getAnimeListEnriched";
import ShareProfile from "@/components/user/ShareProfile";

const item = (id: number, title: string, score: number, genres: string[] = []) =>
  ({ id, title, titleEnglish: null, score, genres, mainPicture: null }) as unknown as EnrichedAnimeItem;
const list = [item(1, "Bleach", 7), item(2, "Naruto", 9), item(3, "Adulto", 10, ["Hentai"]), ...[4, 5, 6, 7, 8].map((id) => item(id, `Extra ${id}`, 1))];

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
    fetchMock.mockResolvedValueOnce(answer({ username: "Graso", enabled: false, showGames: true, favorites: [] }));
  });

  it("empieza apagado y sin enlace", async () => {
    render(<ShareProfile animeList={list} />);
    await waitFor(() => expect(main()).toHaveAttribute("aria-checked", "false"));
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.queryByRole("switch", { name: "Mostrar mis juegos" })).not.toBeInTheDocument();
  });

  it("al activarlo muestra el enlace y deja ocultar los juegos", async () => {
    render(<ShareProfile animeList={list} />);
    await waitFor(() => expect(main()).toBeEnabled());
    fetchMock.mockResolvedValueOnce(answer({ username: "Graso", enabled: true, showGames: true, favorites: [] }));
    fireEvent.click(main());
    expect(await screen.findByRole("link", { name: "Ver mi perfil público" })).toHaveAttribute("href", "/u/Graso");
    expect(fetchMock).toHaveBeenLastCalledWith(API, expect.objectContaining({ method: "PUT", credentials: "include", body: JSON.stringify({ showGames: true }) }));

    fetchMock.mockResolvedValueOnce(answer({ username: "Graso", enabled: true, showGames: false, favorites: [] }));
    fireEvent.click(screen.getByRole("switch", { name: "Mostrar mis juegos" }));
    await waitFor(() => expect(screen.getByRole("switch", { name: "Mostrar mis juegos" })).toHaveAttribute("aria-checked", "false"));
    expect(fetchMock).toHaveBeenLastCalledWith(API, expect.objectContaining({ body: JSON.stringify({ showGames: false }) }));
  });

  it("al apagarlo quita el enlace", async () => {
    fetchMock.mockReset();
    fetchMock.mockResolvedValueOnce(answer({ username: "Graso", enabled: true, showGames: true, favorites: [] }));
    render(<ShareProfile animeList={list} />);
    await screen.findByRole("link");
    fetchMock.mockResolvedValueOnce({ ok: true, status: 204 });
    fireEvent.click(main());
    await waitFor(() => expect(screen.queryByRole("link")).not.toBeInTheDocument());
    expect(fetchMock).toHaveBeenLastCalledWith(API, expect.objectContaining({ method: "DELETE" }));
  });

  it("si falla avisa y no cambia", async () => {
    render(<ShareProfile animeList={list} />);
    await waitFor(() => expect(main()).toBeEnabled());
    fetchMock.mockResolvedValueOnce(answer({}, false));
    fireEvent.click(main());
    expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo guardar");
    expect(main()).toHaveAttribute("aria-checked", "false");
  });

  it("si no puede leer la configuracion no muestra el interruptor como apagado", async () => {
    fetchMock.mockReset();
    fetchMock.mockRejectedValueOnce(new Error("red"));
    render(<ShareProfile animeList={list} />);
    expect(await screen.findByRole("alert")).toHaveTextContent("No pudimos leer");
    expect(screen.queryByRole("switch")).not.toBeInTheDocument();
  });

  it("copia el enlace completo", async () => {
    const writeText = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    fetchMock.mockReset();
    fetchMock.mockResolvedValueOnce(answer({ username: "Graso", enabled: true, showGames: true, favorites: [] }));
    render(<ShareProfile animeList={list} />);
    fireEvent.click(await screen.findByRole("button", { name: "Copiar enlace" }));
    expect(await screen.findByText("Enlace copiado")).toBeInTheDocument();
    expect(writeText).toHaveBeenCalledWith("http://localhost/u/Graso");
  });

  const edit = async (favorites: number[]) => {
    fetchMock.mockReset();
    fetchMock.mockResolvedValueOnce(answer({ username: "Graso", enabled: true, showGames: false, favorites }));
    render(<ShareProfile animeList={list} />);
    fireEvent.click(await screen.findByRole("button", { name: "Elegir favoritos" }));
  };
  const option = (name: string) => screen.getByRole("button", { name });

  it("busca, elige en orden y guarda solo los favoritos", async () => {
    await edit([]);
    expect(screen.queryByRole("button", { name: "Agregar Adulto" })).not.toBeInTheDocument();
    fireEvent.click(option("Agregar Naruto"));
    fireEvent.change(screen.getByRole("searchbox", { name: "Buscar en tu lista" }), { target: { value: "blea" } });
    expect(screen.queryByRole("button", { name: "Agregar Extra 4" })).not.toBeInTheDocument();
    fireEvent.click(option("Agregar Bleach"));
    fetchMock.mockResolvedValueOnce(answer({ username: "Graso", enabled: true, showGames: false, favorites: [2, 1] }));
    fireEvent.click(option("Guardar favoritos"));
    await waitFor(() => expect(screen.queryByRole("searchbox")).not.toBeInTheDocument());
    expect(fetchMock).toHaveBeenLastCalledWith(API, expect.objectContaining({ body: JSON.stringify({ showGames: false, favorites: [2, 1] }) }));
  });

  it("no deja pasar de seis y permite quitar", async () => {
    await edit([2, 4, 5, 6, 7, 8]);
    expect(option("Agregar Bleach")).toBeDisabled();
    fireEvent.click(option("Quitar Naruto"));
    expect(option("Agregar Bleach")).toBeEnabled();
  });

  it("si no se guarda conserva lo elegido", async () => {
    await edit([]);
    fireEvent.click(option("Agregar Naruto"));
    fetchMock.mockResolvedValueOnce(answer({}, false));
    fireEvent.click(option("Guardar favoritos"));
    expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo guardar");
    expect(option("Quitar Naruto")).toBeInTheDocument();
  });

  it("cancelar descarta los cambios", async () => {
    await edit([1]);
    fireEvent.click(option("Quitar Bleach"));
    fireEvent.click(option("Cancelar"));
    fireEvent.click(option("Elegir favoritos"));
    expect(option("Quitar Bleach")).toBeInTheDocument();
  });
});
