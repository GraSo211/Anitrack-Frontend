/** Parses a page number (the `[pagina]` segment) into an integer >= 1; anything invalid falls back to 1. */
export function parsePageParam(value: string | string[] | undefined): number {
    const raw = Array.isArray(value) ? value[0] : value;
    if (!raw || !/^\d+$/.test(raw)) return 1;
    const n = Number(raw);
    return Number.isSafeInteger(n) && n >= 1 ? n : 1;
}
