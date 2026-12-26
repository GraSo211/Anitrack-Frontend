import { render, screen, within } from "@testing-library/react";
import AnidleBoard from "@/components/games/anidle/AnidleBoard";
import type { AnidleView } from "@/types/games/Game";

const view: AnidleView = {
  attemptsLeft: 9, pointsAvailable: 9000, tags: [],
  guesses: [{
    anime: { id: 1, title: "Naruto", english: null, year: 2002 },
    cells: [
      { key: "genres", value: ["Action"], match: "PARTIAL", direction: null },
      { key: "studio", value: "Pierrot", match: "NONE", direction: null },
      { key: "year", value: 2002, match: "NONE", direction: "UP" },
      { key: "season", value: "FALL", match: "EXACT", direction: null },
      { key: "format", value: "TV", match: "EXACT", direction: null },
      { key: "source", value: null, match: "NONE", direction: null },
      { key: "episodes", value: 220, match: "NONE", direction: "DOWN" },
      { key: "score", value: 80, match: "EXACT", direction: null },
    ],
  }],
};

describe("AnidleBoard", () => {
  it("dice en texto el resultado de cada celda, no solo con color", () => {
    render(<AnidleBoard view={view} />);
    const cells = within(screen.getByRole("row", { name: /Naruto/ })).getAllByRole("cell");
    expect(cells.map((c) => c.textContent)).toEqual([
      expect.stringContaining("Parcial"), expect.stringContaining("No coincide"), expect.stringContaining("Más alto"),
      expect.stringContaining("Coincide"), expect.stringContaining("Coincide"), expect.stringContaining("Sin dato"),
      expect.stringContaining("Más bajo"), expect.stringContaining("Coincide"),
    ]);
    expect(cells[3]).toHaveTextContent("Otoño");
  });
});
