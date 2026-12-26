import { render, screen } from "@testing-library/react";
import RecapBanner from "@/components/recap/RecapBanner";
import { useSession } from "@/components/general-components/useSession";

jest.mock("@/components/general-components/useSession", () => ({ useSession: jest.fn() }));

describe("RecapBanner", () => {
  beforeEach(() => jest.useFakeTimers({ now: new Date("2026-12-26T12:00:00Z") }));
  afterEach(() => jest.useRealTimers());

  it("invita a quien tiene sesion durante la temporada", () => {
    (useSession as jest.Mock).mockReturnValue("authenticated");
    render(<RecapBanner />);
    expect(screen.getByRole("link", { name: "Ver mi recap" })).toHaveAttribute("href", "/recap/2026");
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
