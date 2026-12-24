import { render, screen } from "@testing-library/react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Page from "@/app/recomendaciones/page";
import { getRecommendations } from "@/actions/recommendations/getRecommendations";

jest.mock("next/server", () => ({ connection: jest.fn() }));
jest.mock("@/actions/recommendations/getRecommendations", () => ({ getRecommendations: jest.fn() }));

const recommendation = {
  anime: { id: 5, title: { romaji: "Pluto" }, coverImage: {} },
  becauseOf: ["Monster"],
};

const renderPage = async (result: unknown) => {
  (getRecommendations as jest.Mock).mockResolvedValue(result);
  render(await Page());
};

describe("Página de recomendaciones", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (cookies as jest.Mock).mockResolvedValue({ get: () => ({ value: "abc" }) });
  });

  it("redirige sin token", async () => {
    (cookies as jest.Mock).mockResolvedValue({ get: () => undefined });
    (redirect as unknown as jest.Mock).mockImplementationOnce(() => {
      throw new Error("NEXT_REDIRECT");
    });

    await expect(Page()).rejects.toThrow("NEXT_REDIRECT");
    expect(redirect).toHaveBeenCalledWith("/iniciar-sesion");
    expect(getRecommendations).not.toHaveBeenCalled();
  });

  it("pide 30 y muestra la grilla", async () => {
    await renderPage({ basedOn: 3, recommendations: [recommendation] });

    expect(getRecommendations).toHaveBeenCalledWith("abc", 30);
    expect(screen.getByText("Basadas en 3 animes que te gustaron")).toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveAttribute("href", "/anime/a-5");
  });

  it("usa el singular con un solo anime", async () => {
    await renderPage({ basedOn: 1, recommendations: [recommendation] });

    expect(screen.getByText("Basadas en 1 anime que te gustó")).toBeInTheDocument();
  });

  it("muestra el error", async () => {
    await renderPage(null);

    expect(screen.getByText("Error al cargar tus recomendaciones")).toBeInTheDocument();
  });

  it("explica cómo puntuar si no hay animes que gustaron", async () => {
    await renderPage({ basedOn: 0, recommendations: [] });

    expect(screen.getByText(/Puntuá con 7 o más/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ir a mi lista" })).toHaveAttribute("href", "/mi-lista");
  });

  it("ofrece el catálogo si no hay sugerencias nuevas", async () => {
    await renderPage({ basedOn: 2, recommendations: [] });

    expect(screen.getByText("No hay sugerencias nuevas")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Explorar animes" })).toHaveAttribute("href", "/animes");
  });
});
