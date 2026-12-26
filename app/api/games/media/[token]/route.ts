import { forwardGameRequest } from "@/utils/games/gameApi";

/** Imágenes y audio de los retos. */
export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
    const { token } = await params;
    return forwardGameRequest(`/media/${encodeURIComponent(token)}`, {}, { cacheable: true });
}
