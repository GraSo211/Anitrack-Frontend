import { canonicalAnimePath } from "@/utils/animeCanonical";
import type { Anime } from "@/types/anime/Anime";

describe("canonicalAnimePath", () => {
    it("uses the AniList id when numeric", () => {
        const anime = { id: 154587 } as Anime;
        expect(canonicalAnimePath(anime, "m-52991")).toBe("/anime/a-154587");
    });

    it("falls back to the requested id when id is not a number", () => {
        const anime = { id: undefined } as unknown as Anime;
        expect(canonicalAnimePath(anime, "m-52991")).toBe("/anime/m-52991");
    });
});
