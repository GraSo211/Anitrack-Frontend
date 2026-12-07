import { peopleView } from "@/utils/peopleView";
import type { PageResult } from "@/types/anime/AnimeExtras";

const result = (items: number[]): PageResult<number> => ({ items, page: 1, hasNextPage: false, total: 0 });

describe("peopleView", () => {
    it("null -> notFound", () => {
        expect(peopleView(null)).toBe("notFound");
    });

    it("sin items -> empty", () => {
        expect(peopleView(result([]))).toBe("empty");
    });

    it("con items -> list", () => {
        expect(peopleView(result([1]))).toBe("list");
    });
});
