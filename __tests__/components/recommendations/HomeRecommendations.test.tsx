import { render, screen, waitFor, act } from "@testing-library/react";
import HomeRecommendations from "@/components/recommendations/HomeRecommendations";
import { useSessionStore } from "@/stores/session";

const item = { anime: { id: 5, title: { romaji: "Pluto" }, coverImage: {} }, becauseOf: ["Monster"] };

describe("HomeRecommendations", () => {
  const originalFetch = global.fetch;
  const fetchMock = jest.fn();

  const respond = (status: number, body?: unknown) =>
    fetchMock.mockResolvedValue({ ok: status === 200, status, json: async () => body });

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = fetchMock as unknown as typeof fetch;
    useSessionStore.setState({ status: "authenticated" });
  });
  afterEach(() => act(() => useSessionStore.setState({ status: "loading" })));
  afterAll(() => {
    global.fetch = originalFetch;
  });

  it("sin sesión no renderiza nada ni pide recomendaciones", () => {
    useSessionStore.setState({ status: "anonymous" });
    const { container } = render(<HomeRecommendations />);

    expect(container).toBeEmptyDOMElement();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("con sesión muestra el skeleton y después las tarjetas", async () => {
    respond(200, { basedOn: 2, recommendations: [item] });
    render(<HomeRecommendations />);

    expect(screen.getByTestId("recommendation-skeleton")).toBeInTheDocument();
    expect(await screen.findByRole("heading", { level: 3, name: "Pluto" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Recomendado para vos" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver todas" })).toHaveAttribute("href", "/recomendaciones");
    expect(fetchMock).toHaveBeenCalledWith("/api/recommendations", expect.objectContaining({ cache: "no-store" }));
  });

  it("no renderiza nada si falla la red", async () => {
    fetchMock.mockRejectedValue(new Error("network"));
    const { container } = render(<HomeRecommendations />);

    await waitFor(() => expect(container).toBeEmptyDOMElement());
  });

  it("aborta el pedido al desmontar", () => {
    fetchMock.mockReturnValue(new Promise(() => {}));
    const { unmount } = render(<HomeRecommendations />);
    const { signal } = fetchMock.mock.calls[0][1];
    expect(signal.aborted).toBe(false);

    unmount();

    expect(signal.aborted).toBe(true);
  });

  it.each([
    ["401", 401, undefined],
    ["error del backend", 502, undefined],
    ["basedOn 0", 200, { basedOn: 0, recommendations: [] }],
    ["lista vacía", 200, { basedOn: 3, recommendations: [] }],
  ])("no renderiza nada con %s", async (_, status, body) => {
    respond(status, body);
    const { container } = render(<HomeRecommendations />);

    await waitFor(() => expect(container).toBeEmptyDOMElement());
  });
});
