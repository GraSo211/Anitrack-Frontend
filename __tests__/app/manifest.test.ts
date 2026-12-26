import { existsSync, readFileSync } from "fs";
import { join } from "path";
import manifest from "@/app/manifest";

describe("manifest", () => {
  it("permite instalar la web", () => {
    expect(manifest()).toMatchObject({ short_name: "Anitrack", start_url: "/en-emision", display: "standalone", lang: "es" });
  });

  it("los iconos existen y miden lo que dicen", () => {
    const icons = manifest().icons!;
    expect(icons.map((icon) => icon.sizes)).toEqual(expect.arrayContaining(["192x192", "512x512"]));
    expect(icons.some((icon) => icon.purpose === "maskable")).toBe(true);
    for (const icon of icons) {
      const file = join(process.cwd(), "public", icon.src);
      expect(existsSync(file)).toBe(true);
      const png = readFileSync(file);
      expect(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`).toBe(icon.sizes);
    }
  });
});
