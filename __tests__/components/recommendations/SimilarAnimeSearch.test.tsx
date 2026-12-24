import { act, fireEvent, render, screen } from "@testing-library/react";
import SimilarAnimeSearch from "@/components/recommendations/SimilarAnimeSearch";

// Each mock resolves to the body of its endpoint; null stands for an error response.
const searchMock = jest.fn();
const similarMock = jest.fn();

const fetchMock = async (url: string, { signal }: { signal: AbortSignal }) => {
  const id = url.match(/^\/api\/animes\/(\d+)\/similar$/)?.[1];
  const body = await (id
    ? similarMock(Number(id), signal)
    : searchMock(new URL(url, "http://localhost").searchParams.get("name"), signal));
  return { ok: body !== null, json: async () => body };
};

const suggestion = (id: number, title: string) => ({ id, idMal: id, title: { romaji: title } });
const card = (id: number, title: string) => ({ id, title: { romaji: title }, coverImage: {} });

const deferred = <T,>() => {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => (resolve = done));
  return { promise, resolve };
};

const input = () => screen.getByRole("combobox");
const flush = () => act(async () => {
  await jest.advanceTimersByTimeAsync(300);
});
const type = async (value: string) => {
  fireEvent.change(input(), { target: { value } });
  await flush();
};
const press = async (key: string) => {
  await act(async () => {
    fireEvent.keyDown(input(), { key });
  });
};

describe("SimilarAnimeSearch", () => {
  const originalFetch = global.fetch;
  afterAll(() => {
    global.fetch = originalFetch;
  });

  beforeEach(() => {
    jest.useFakeTimers();
    jest.resetAllMocks();
    global.fetch = fetchMock as unknown as typeof fetch;
    searchMock.mockResolvedValue([suggestion(1, "Re:Zero"), suggestion(2, "Steins;Gate")]);
    similarMock.mockResolvedValue([card(9, "Mushoku Tensei")]);
  });
  afterEach(() => jest.useRealTimers());

  it("busca con debounce y al elegir muestra los similares sin navegar", async () => {
    render(<SimilarAnimeSearch />);
    fireEvent.change(input(), { target: { value: "re" } });
    expect(searchMock).not.toHaveBeenCalled();
    await type("re zero");
    expect(searchMock).toHaveBeenCalledTimes(1);

    await act(async () => {
      fireEvent.click(screen.getByRole("option", { name: "Re:Zero" }));
    });

    expect(similarMock).toHaveBeenCalledWith(1, expect.anything());
    expect(screen.getByRole("heading", { level: 3, name: "Similares a Re:Zero" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 4, name: "Mushoku Tensei" }).closest("a")).toHaveAttribute("href", "/anime/a-9");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("se maneja con flechas, Enter y Escape", async () => {
    render(<SimilarAnimeSearch />);
    await type("re");

    await press("ArrowDown");
    await press("ArrowDown");
    expect(input()).toHaveAttribute("aria-activedescendant", "similar-search-result-1");
    await press("Enter");
    expect(similarMock).toHaveBeenLastCalledWith(2, expect.anything());

    await type("re");
    await press("Enter");
    expect(similarMock).toHaveBeenLastCalledWith(1, expect.anything());

    await type("re");
    await press("Escape");
    expect(input()).toHaveValue("");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("no permite elegir sugerencias de un texto anterior", async () => {
    render(<SimilarAnimeSearch />);
    await type("naruto");

    fireEvent.change(input(), { target: { value: "re zero" } });
    expect(screen.queryByRole("option")).not.toBeInTheDocument();
    await press("Enter");

    expect(similarMock).not.toHaveBeenCalled();
  });

  it("no conserva «Sin sugerencias» al cambiar el texto", async () => {
    searchMock.mockResolvedValueOnce([]);
    render(<SimilarAnimeSearch />);
    await type("zzz");

    fireEvent.change(input(), { target: { value: "re" } });

    expect(screen.queryByText("Sin sugerencias. Probá con otro título.")).not.toBeInTheDocument();
  });

  it("mantiene visible la opción activa", async () => {
    const scrollIntoView = jest.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    render(<SimilarAnimeSearch />);
    await type("re");

    await press("ArrowDown");

    expect(scrollIntoView).toHaveBeenCalledWith({ block: "nearest" });
    expect(scrollIntoView.mock.contexts[0]).toBe(screen.getByRole("option", { name: "Re:Zero" }));
    delete (Element.prototype as Partial<Element>).scrollIntoView;
  });

  it("descarta sugerencias de una búsqueda anterior", async () => {
    const old = deferred<unknown>();
    searchMock.mockReturnValueOnce(old.promise).mockResolvedValueOnce([suggestion(2, "Nueva")]);
    render(<SimilarAnimeSearch />);
    await type("vieja");
    await type("nueva");

    await act(async () => old.resolve([suggestion(1, "Vieja")]));

    expect(screen.getByRole("option", { name: "Nueva" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Vieja" })).not.toBeInTheDocument();
    expect(searchMock.mock.calls[0][1].aborted).toBe(true);
  });

  it("descarta los similares de un anime elegido antes", async () => {
    const old = deferred<unknown>();
    similarMock.mockReturnValueOnce(old.promise).mockResolvedValueOnce([card(8, "Actual")]);
    render(<SimilarAnimeSearch />);
    await type("re");
    await press("Enter");
    await type("st");
    await press("ArrowDown");
    await press("ArrowDown");
    await press("Enter");

    await act(async () => old.resolve([card(7, "Atrasado")]));

    expect(screen.getByRole("heading", { name: "Similares a Steins;Gate" })).toBeInTheDocument();
    expect(screen.getByText("Actual")).toBeInTheDocument();
    expect(screen.queryByText("Atrasado")).not.toBeInTheDocument();
    expect(similarMock.mock.calls[0][1].aborted).toBe(true);
  });

  it("avisa cuando no hay sugerencias ni similares", async () => {
    searchMock.mockResolvedValueOnce([]);
    similarMock.mockResolvedValue([]);
    render(<SimilarAnimeSearch />);

    await type("zzz");
    expect(screen.getAllByText("Sin sugerencias. Probá con otro título.").length).toBeGreaterThan(0);

    await type("re");
    await press("Enter");
    expect(screen.getByText("No hay animes similares")).toBeInTheDocument();
  });

  it("permite reintentar la búsqueda y los similares", async () => {
    searchMock.mockResolvedValueOnce(null);
    similarMock.mockResolvedValueOnce(null);
    render(<SimilarAnimeSearch />);
    const retry = () => act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    });

    await type("re");
    await retry();
    expect(searchMock).toHaveBeenCalledTimes(2);

    await press("Enter");
    expect(screen.getByText("No se pudieron cargar los similares")).toBeInTheDocument();
    await retry();
    expect(screen.getByText("Mushoku Tensei")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3 })).toHaveFocus();
  });
});
