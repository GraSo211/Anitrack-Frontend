import { readableTextColor } from "@/utils/readableTextColor";

describe("readableTextColor", () => {
  it.each([["#1CE783", "dark"], ["#FF9900", "dark"], ["#F88B24", "dark"], ["#00CC36", "dark"], ["#E50914", "light"], ["#0D69C0", "light"]])("%s -> %s", (c, e) => {
    expect(readableTextColor(c)).toBe(e);
  });
  it("acepta hex de 3 dígitos y sin #", () => {
    expect(readableTextColor("#fff")).toBe("dark");
    expect(readableTextColor("000")).toBe("light");
  });
  it("entrada inválida devuelve null", () => {
    expect(readableTextColor("red")).toBeNull();
    expect(readableTextColor(null)).toBeNull();
    expect(readableTextColor("#12")).toBeNull();
  });
});
