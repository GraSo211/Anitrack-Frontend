import { render, screen, fireEvent } from "@testing-library/react";
import DescriptionSection from "@/components/anime/DescriptionSection";

describe("DescriptionSection", () => {
    it("sin original no muestra aviso ni botón", () => {
        render(<DescriptionSection description="A boy<br>wants" />);
        expect(screen.getByText(/A boy/)).toBeInTheDocument();
        expect(screen.queryByText("Traducción automática")).not.toBeInTheDocument();
        expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });

    it("con traducción alterna entre traducción y original", () => {
        render(<DescriptionSection description="Un chico &amp; rey" original="A boy &amp; king" />);
        expect(screen.getByText("Un chico & rey")).toBeInTheDocument();
        expect(screen.getByText("Traducción automática")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Ver original" }));
        expect(screen.getByText("A boy & king")).toBeInTheDocument();
        expect(screen.getByText("Original en inglés")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Ver traducción" }));
        expect(screen.getByText("Un chico & rey")).toBeInTheDocument();
    });
});
