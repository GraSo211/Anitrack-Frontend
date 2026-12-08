import { isTranslationPending } from "@/utils/translationPending";

describe("isTranslationPending", () => {
    it("usa el campo del backend cuando viene", () => {
        expect(isTranslationPending({ description: "A boy", descriptionTranslationPending: true })).toBe(true);
        expect(isTranslationPending({ description: "A boy", descriptionTranslationPending: false })).toBe(false);
    });

    it("sin el campo (respuesta cacheada del backend anterior) está pendiente si no está traducida", () => {
        expect(isTranslationPending({ description: "A boy" })).toBe(true);
        expect(isTranslationPending({ description: "A boy", descriptionTranslated: false })).toBe(true);
        expect(isTranslationPending({ description: "Un chico", descriptionTranslated: true })).toBe(false);
    });

    it("sin descripción no hay nada que traducir", () => {
        expect(isTranslationPending({})).toBe(false);
        expect(isTranslationPending({ description: "" })).toBe(false);
    });
});
