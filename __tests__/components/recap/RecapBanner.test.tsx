import { render, screen, waitFor } from "@testing-library/react";
import RecapBanner from "@/components/recap/RecapBanner";
import { useSession } from "@/components/general-components/useSession";

jest.mock("@/components/general-components/useSession", () => ({ useSession: jest.fn() }));

describe("RecapBanner", () => {
  beforeEach(() => jest.useFakeTimers({ now: new Date("2026-12-26T12:00:00Z") }));
  beforeEach(() => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 404 }) as jest.Mock;
  });
  afterEach(() => jest.useRealTimers());

  it("invita a quien tiene sesion durante la temporada", () => {
    (useSession as jest.Mock).mockReturnValue("authenticated");
    render(<RecapBanner />);
    expect(screen.getByRole("link", { name: "Ver mi recap" })).toHaveAttribute("href", "/recap/2026");
  });

  it("muestra las cifras y portadas de esa persona", async () => {
    (useSession as jest.Mock).mockReturnValue("authenticated");
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ animes: 32, episodes: 407, minutes: 9720, covers: ["https://cdn.myanimelist.net/a.jpg"] }) }) as jest.Mock;
    const { container } = render(<RecapBanner />);
    expect(await screen.findByText("Viste 32 animes: 407 episodios en 162 horas.")).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledWith("/recap/2026/resumen", expect.anything());
    expect(container.querySelectorAll("img")).toHaveLength(1);
  });

  it("sin datos queda la invitacion sola", async () => {
    (useSession as jest.Mock).mockReturnValue("authenticated");
    const { container } = render(<RecapBanner />);
    await waitFor(() => expect(container.querySelector("[data-covers]")).toBeNull());
    expect(screen.getByRole("link", { name: "Ver mi recap" })).toBeInTheDocument();
  });

  it("no aparece sin sesion ni fuera de temporada", () => {
    (useSession as jest.Mock).mockReturnValue("anonymous");
    const { container, rerender } = render(<RecapBanner />);
    expect(container).toBeEmptyDOMElement();
    jest.setSystemTime(new Date("2027-03-01T12:00:00Z"));
    (useSession as jest.Mock).mockReturnValue("authenticated");
    rerender(<RecapBanner />);
    expect(container).toBeEmptyDOMElement();
  });
});
