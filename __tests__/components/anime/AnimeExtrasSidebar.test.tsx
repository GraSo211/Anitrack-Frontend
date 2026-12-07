import { render, screen, fireEvent } from "@testing-library/react";
import TagList from "@/components/anime/TagList";
import StreamingLinks from "@/components/anime/StreamingLinks";
import RankingBadges from "@/components/anime/RankingBadges";

const tag = (name: string, rank: number, spoiler = false) => ({ name, rank, category: null, spoiler });

describe("AnimeExtrasSidebar", () => {
  it("TagList oculta spoilers hasta tocar 'Mostrar spoilers'", () => {
    render(<TagList tags={[tag("Elf", 96), tag("Tragedy", 70, true)]} />);
    expect(screen.getByText("Elf 96%")).toBeInTheDocument();
    expect(screen.queryByText("Tragedy 70%")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Mostrar spoilers" }));
    expect(screen.getByText("Tragedy 70%")).toBeInTheDocument();
  });
  it("TagList con solo spoilers muestra solo el botón", () => {
    render(<TagList tags={[tag("Tragedy", 70, true)]} />);
    expect(screen.queryByText("Tragedy 70%")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Mostrar spoilers" })).toBeInTheDocument();
  });
  it("TagList ordena por rank descendente y muestra 'Nombre NN%'", () => {
    render(<TagList tags={[tag("B", 50), tag("A", 90)]} />);
    const chips = screen.getAllByText(/%$/).map((e) => e.textContent);
    expect(chips).toEqual(["A 90%", "B 50%"]);
  });
  it("StreamingLinks abre en pestaña nueva", () => {
    render(<StreamingLinks links={[{ site: "Crunchyroll", url: "https://cr.example/x", icon: null, color: "#f47521", language: "ES" }]} />);
    const a = screen.getByRole("link", { name: /Crunchyroll/ });
    expect(a).toHaveAttribute("href", "https://cr.example/x");
    expect(a).toHaveAttribute("target", "_blank");
    expect(a).toHaveAttribute("rel", "noopener noreferrer");
  });
  it("los tres componentes no renderizan nada sin datos", () => {
    expect(render(<TagList tags={[]} />).container).toBeEmptyDOMElement();
    expect(render(<TagList tags={null} />).container).toBeEmptyDOMElement();
    expect(render(<StreamingLinks links={[]} />).container).toBeEmptyDOMElement();
    expect(render(<StreamingLinks links={null} />).container).toBeEmptyDOMElement();
    expect(render(<RankingBadges rankings={[]} />).container).toBeEmptyDOMElement();
    expect(render(<RankingBadges rankings={null} />).container).toBeEmptyDOMElement();
  });
});
