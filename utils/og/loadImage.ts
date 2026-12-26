import sharp from "sharp";

const TIMEOUT_MS = 5000;

/**
 * Downloads an image cropped to its slot, as a JPEG data URI. The card renderer only reads
 * some formats and fails as a whole if one image does, so a broken image becomes null.
 */
export async function loadImage(src: string, width: number, height: number): Promise<string | null> {
    try {
        const response = await fetch(src, { signal: AbortSignal.timeout(TIMEOUT_MS), cache: "no-store" });
        if (!response.ok) throw new Error(`Error status: ${response.status}`);
        const image = await sharp(Buffer.from(await response.arrayBuffer()))
            .resize(width, height, { fit: "cover", position: "top" })
            .jpeg({ quality: 88 })
            .toBuffer();
        return `data:image/jpeg;base64,${image.toString("base64")}`;
    } catch (error) {
        console.error("No se pudo cargar la imagen de la tarjeta:", src, error);
        return null;
    }
}
