import { render, screen } from "@testing-library/react";
import TermsPage from "@/app/terminos/page";
import PrivacyPage from "@/app/privacidad/page";

describe("paginas legales", () => {
  it("los terminos tienen un unico titulo principal", () => {
    render(<TermsPage />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Términos de uso");
  });

  it("la politica de privacidad nombra cada cookie que se guarda", () => {
    const { container } = render(<PrivacyPage />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Política de privacidad");
    for (const cookie of ["access_token", "refresh_token", "session_fresh", "game_guest", "Cloudinary"]) {
      expect(container).toHaveTextContent(cookie);
    }
  });
});
