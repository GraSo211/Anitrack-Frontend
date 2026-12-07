import { episodeBlocks, initialBlockIndex } from "@/utils/episodeBlocks";

describe("episodeBlocks", () => {
  it("divide en bloques de 50", () => {
    expect(episodeBlocks(50)).toEqual([{ start: 1, end: 50 }]);
    expect(episodeBlocks(51)).toEqual([{ start: 1, end: 50 }, { start: 51, end: 51 }]);
    expect(episodeBlocks(1150)).toHaveLength(23);
  });

  it("sin episodios no hay bloques", () => {
    expect(episodeBlocks(0)).toEqual([]);
  });
});

describe("initialBlockIndex", () => {
  it("abre en el bloque del siguiente episodio sin ver", () => {
    expect(initialBlockIndex(1150, 1102)).toBe(22);
    expect(initialBlockIndex(1150, 0)).toBe(0);
    expect(initialBlockIndex(100, 50)).toBe(1);
    expect(initialBlockIndex(100, 100)).toBe(1);
  });

  it("con total 0 devuelve 0", () => {
    expect(initialBlockIndex(0, 5)).toBe(0);
  });
});
