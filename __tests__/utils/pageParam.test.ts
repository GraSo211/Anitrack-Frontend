import { parsePageParam } from "@/utils/pageParam";

describe("parsePageParam", () => {
    it.each([
        [undefined, 1],
        ["2", 2],
        ["0", 1],
        ["-3", 1],
        ["abc", 1],
        ["2.5", 1],
        [["3", "4"], 3],
    ])("parsePageParam(%p) → %p", (v, n) => {
        expect(parsePageParam(v as string | string[] | undefined)).toBe(n);
    });
});
