import { peopleMetadata, peoplePagePath } from "@/utils/peopleMetadata";

describe("peopleMetadata", () => {
    it("página 1: canonical sin query y título", () => {
        const m = peopleMetadata("Personajes", "Frieren", "/anime/a-1/personajes", 1);
        expect(m.title).toBe("Personajes de Frieren");
        expect(m.alternates?.canonical).toBe("/anime/a-1/personajes");
    });

    it("página 3: canonical autorreferente con ?pagina=3", () => {
        const m = peopleMetadata("Staff", "Frieren", "/anime/a-1/staff", 3);
        expect(m.title).toBe("Staff de Frieren");
        expect(m.alternates?.canonical).toBe("/anime/a-1/staff?pagina=3");
    });

    it("noindex añade robots index:false y por defecto no hay robots", () => {
        expect(peopleMetadata("Staff", "F", "/x", 5, true).robots).toEqual({ index: false });
        expect(peopleMetadata("Staff", "F", "/x", 5).robots).toBeUndefined();
    });

    it("peoplePagePath omite la query en página 1", () => {
        expect(peoplePagePath("/x", 1)).toBe("/x");
        expect(peoplePagePath("/x", 2)).toBe("/x?pagina=2");
    });
});
