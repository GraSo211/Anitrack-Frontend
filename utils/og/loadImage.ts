import sharp from "sharp";

const TIMEOUT_MS = 5000;

async function download(src: string): Promise<Buffer> {
    const response = await fetch(src, { signal: AbortSignal.timeout(TIMEOUT_MS), cache: "no-store" });
    if (!response.ok) throw new Error(`Error status: ${response.status}`);
    return Buffer.from(await response.arrayBuffer());
}

const dataUri = (jpeg: Buffer) => `data:image/jpeg;base64,${jpeg.toString("base64")}`;

/**
 * Downloads an image cropped to its slot, as a JPEG data URI. The card renderer only reads
 * some formats and fails as a whole if one image does, so a broken image becomes null.
 */
export async function loadImage(src: string, width: number, height: number): Promise<string | null> {
    try {
        const image = await sharp(await download(src))
            .resize(width, height, { fit: "cover", position: "top" })
            .jpeg({ quality: 88 })
            .toBuffer();
        return dataUri(image);
    } catch (error) {
        console.error("No se pudo cargar la imagen de la tarjeta:", src, error);
        return null;
    }
}

/** The same image out of focus and dark enough for white text, to fill the background. */
export async function loadBackdrop(src: string, width: number, height: number): Promise<string | null> {
    try {
        // Blurred small and then enlarged: same look, much less work.
        const small = await sharp(await download(src))
            .resize(Math.round(width / 6), Math.round(height / 6), { fit: "cover" })
            .blur(14)
            .modulate({ saturation: 1.35 })
            .linear(0.34, 10)
            .png()
            .toBuffer();
        return dataUri(await sharp(small).resize(width, height).jpeg({ quality: 85 }).toBuffer());
    } catch (error) {
        console.error("No se pudo cargar el fondo de la tarjeta:", src, error);
        return null;
    }
}
