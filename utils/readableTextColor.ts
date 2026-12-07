/**
 * Devuelve "dark" o "light" según la luminancia relativa del fondo (WCAG).
 * Acepta hex de 3 o 6 dígitos; devuelve null si la entrada no es válida.
 */
export function readableTextColor(hex: string | null | undefined): "dark" | "light" | null {
    if (!hex) return null;
    let h = hex.trim().replace(/^#/, "");
    if (/^[0-9a-f]{3}$/i.test(h)) h = h.split("").map((c) => c + c).join("");
    if (!/^[0-9a-f]{6}$/i.test(h)) return null;
    const lin = (i: number) => {
        const c = parseInt(h.slice(i, i + 2), 16) / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    };
    const L = 0.2126 * lin(0) + 0.7152 * lin(2) + 0.0722 * lin(4);
    // contraste con negro (L+0.05)/0.05 vs con blanco 1.05/(L+0.05)
    return (L + 0.05) / 0.05 >= 1.05 / (L + 0.05) ? "dark" : "light";
}
