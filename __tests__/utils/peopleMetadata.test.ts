import { peopleMetadata, peoplePagePath } from "@/utils/peopleMetadata";

describe("peopleMetadata", () => {
    it("página 1: canonical en la ruta base y título", () => {
        const m = peopleMetadata("Personajes", "Frieren", "/anime/a-1/personajes", 1);
        expect(m.title).toBe("Personajes de Frieren");
        expect(m.alternates?.canonical).toBe("/anime/a-1/personajes");
    });

    it("página 3: canonical autorreferente en /3", () => {
        const m = peopleMetadata("Staff", "Frieren", "/anime/a-1/staff", 3);
        expect(m.title).toBe("Staff de Frieren");
        expect(m.alternates?.canonical).toBe("/anime/a-1/staff/3");
    });

    it("noindex añade robots index:false y por defecto no hay robots", () => {
        expect(peopleMetadata("Staff", "F", "/x", 5, true).robots).toEqual({ index: false });
        expect(peopleMetadata("Staff", "F", "/x", 5).robots).toBeUndefined();
    });

    it("nombra hasta cuatro personas en la descripción", () => {
        const description = (names: string[]) => peopleMetadata("Staff", "F", "/x", 1, false, names).description;
        expect(description(["A", "B"])).toBe("Staff de F: A, B. Mirá la lista completa en Anitrack.");
        expect(description(["A", "B", "C", "D", "E"])).toContain("A, B, C, D y más.");
        expect(description([])).toBe("Staff de F en Anitrack.");
    });

    it("peoplePagePath usa la ruta base en página 1", () => {
        expect(peoplePagePath("/x", 1)).toBe("/x");
        expect(peoplePagePath("/x", 2)).toBe("/x/2");
    });
});
