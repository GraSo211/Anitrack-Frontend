import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import CalendarSubscribe from "@/components/calendar/CalendarSubscribe";
import { useCurrentUser } from "@/components/general-components/useCurrentUser";

jest.mock("@/components/general-components/useCurrentUser", () => ({ useCurrentUser: jest.fn() }));

const FEED = "https://api.test/api/v1/calendar/graso.ics";
const currentUser = useCurrentUser as jest.Mock;
const fetchMock = jest.fn();
const writeText = jest.fn();

const open = () => fireEvent.click(screen.getByRole("button", { name: "Agregar a mi calendario" }));

describe("CalendarSubscribe", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.NEXT_PUBLIC_BACKEND_URL = "https://api.test";
    currentUser.mockReturnValue({ user: { name: "graso" }, loading: false });
    fetchMock.mockResolvedValue({ ok: true, status: 200 });
    global.fetch = fetchMock;
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    writeText.mockResolvedValue(undefined);
  });

  it("sin sesion lleva a iniciarla", () => {
    render(<CalendarSubscribe isAuthenticated={false} />);
    expect(screen.getByRole("link", { name: "Agregar a mi calendario" })).toHaveAttribute("href", "/iniciar-sesion");
    expect(currentUser).not.toHaveBeenCalled();
  });

  it("no pide nada hasta que se abre", () => {
    render(<CalendarSubscribe isAuthenticated />);
    expect(currentUser).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("ofrece Google, Apple y Outlook, y copiar el enlace", async () => {
    render(<CalendarSubscribe isAuthenticated />);
    open();
    const google = await screen.findByRole("link", { name: "Google Calendar" });
    expect(google).toHaveAttribute(
      "href",
      `https://calendar.google.com/calendar/render?cid=${encodeURIComponent("webcal://api.test/api/v1/calendar/graso.ics")}`,
    );
    expect(screen.getByRole("link", { name: "Apple u Outlook" })).toHaveAttribute("href", "webcal://api.test/api/v1/calendar/graso.ics");
    expect(fetchMock).toHaveBeenCalledWith(FEED);
    fireEvent.click(screen.getByRole("button", { name: "Copiar enlace" }));
    expect(await screen.findByText("Enlace copiado")).toBeInTheDocument();
    expect(writeText).toHaveBeenCalledWith(FEED);
  });

  it("con la lista privada explica que hacer y no da enlaces", async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 403 });
    render(<CalendarSubscribe isAuthenticated />);
    open();
    expect(await screen.findByRole("alert")).toHaveTextContent("Tu lista de MyAnimeList es privada");
    expect(screen.queryByRole("link", { name: "Google Calendar" })).not.toBeInTheDocument();
  });

  it("si falla deja reintentar", async () => {
    fetchMock.mockRejectedValueOnce(new Error("red"));
    render(<CalendarSubscribe isAuthenticated />);
    open();
    expect(await screen.findByRole("alert")).toHaveTextContent("No pudimos preparar tu calendario");
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByRole("link", { name: "Google Calendar" })).toBeInTheDocument();
  });

  it("si no se puede leer el usuario avisa", async () => {
    currentUser.mockReturnValue({ user: null, loading: false });
    render(<CalendarSubscribe isAuthenticated />);
    open();
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("No pudimos preparar tu calendario"));
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
