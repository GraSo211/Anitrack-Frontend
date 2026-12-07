import { render, screen } from "@testing-library/react";
import PeoplePageLayout from "@/components/anime/people/PeoplePageLayout";

const renderLayout = (page: number, hasNextPage: boolean) =>
    render(
        <PeoplePageLayout heading="Personajes de Frieren" title="Frieren" animePath="/anime/a-1" page={page} hasNextPage={hasNextPage} basePath="/anime/a-1/personajes">
            <p>contenido</p>
        </PeoplePageLayout>,
    );

describe("PeoplePageLayout", () => {
    it("en la página 1 no hay 'Anterior' y 'Siguiente' apunta a ?pagina=2", () => {
        renderLayout(1, true);
        expect(screen.queryByText("Anterior")).toBeNull();
        expect(screen.getByText("Página 1")).toBeInTheDocument();
        expect(screen.getByText("Siguiente").closest("a")).toHaveAttribute("href", "/anime/a-1/personajes?pagina=2");
        expect(screen.getByText("← Volver a Frieren").closest("a")).toHaveAttribute("href", "/anime/a-1");
    });

    it("el h1 indica qué página es", () => {
        renderLayout(1, false);
        expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Personajes de Frieren");
    });

    it("en la página 2 'Anterior' apunta a basePath sin query", () => {
        renderLayout(2, true);
        expect(screen.getByText("Anterior").closest("a")).toHaveAttribute("href", "/anime/a-1/personajes");
    });

    it("en la página 3 'Anterior' apunta a ?pagina=2", () => {
        renderLayout(3, false);
        expect(screen.getByText("Anterior").closest("a")).toHaveAttribute("href", "/anime/a-1/personajes?pagina=2");
    });

    it("sin hasNextPage no hay 'Siguiente'", () => {
        renderLayout(2, false);
        expect(screen.queryByText("Siguiente")).toBeNull();
    });
});

describe("PeoplePageLayout landmarks", () => {
    it("no renderiza un <main> propio", () => {
        renderLayout(1, false);
        expect(screen.queryByRole("main")).toBeNull();
    });
});
