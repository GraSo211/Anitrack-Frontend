import { readFile } from "node:fs/promises";
import { join } from "node:path";

const font = (weight: string) => readFile(join(process.cwd(), "assets/fonts", `Montserrat-${weight}.ttf`));

/** Fonts for images drawn with next/og. */
export async function imageFonts() {
    const [medium, bold] = await Promise.all([font("Medium"), font("Bold")]);
    return [
        { name: "Montserrat", data: medium, weight: 500 as const },
        { name: "Montserrat", data: bold, weight: 700 as const },
    ];
}
