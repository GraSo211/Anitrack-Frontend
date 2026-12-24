import { fireEvent, render, screen } from "@testing-library/react";
import RecommendationCard from "@/components/recommendations/RecommendationCard";

const anime = {
  id: 21,
  title: { romaji: "Romaji", english: "English" },
  coverImage: { large: "https://s4.anilist.co/cover.jpg" },
  averageScore: 87,
};

describe("RecommendationCard", () => {
  it("enlaza por id de AniList y muestra título en inglés y puntuación", () => {
    render(<RecommendationCard anime={anime} becauseOf={["Monster"]} />);

    expect(screen.getByRole("link")).toHaveAttribute("href", "/anime/a-21");
    expect(screen.getByRole("heading", { name: "English" })).toBeInTheDocument();
    expect(screen.getByText("87%")).toBeInTheDocument();
    expect(screen.getByText("Porque te gustó Monster")).toBeInTheDocument();
  });

  it("usa el plural con dos títulos", () => {
    render(<RecommendationCard anime={anime} becauseOf={["Monster", "Pluto"]} />);

    expect(screen.getByText("Porque te gustaron Monster y Pluto")).toBeInTheDocument();
  });

  it("cubre portada, título y puntuación ausentes", () => {
    render(<RecommendationCard anime={{ id: 1, title: {}, coverImage: {} }} becauseOf={["Monster"]} />);

    expect(screen.getByRole("img").getAttribute("src")).toContain("/coverImagePlaceholder.png");
    expect(screen.getByRole("heading", { name: "Sin título" })).toBeInTheDocument();
    expect(screen.queryByText(/%/)).not.toBeInTheDocument();
  });

  it("cambia al placeholder si la portada falla", () => {
    render(<RecommendationCard anime={anime} becauseOf={["Monster"]} />);
    fireEvent.error(screen.getByRole("img"));

    expect(screen.getByRole("img").getAttribute("src")).toContain("/coverImagePlaceholder.png");
  });
});
