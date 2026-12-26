import { forwardGameRequest } from "@/utils/games/gameApi";

export async function POST(_request: Request, { params }: { params: Promise<{ game: string }> }) {
    const { game } = await params;
    return forwardGameRequest(`/${encodeURIComponent(game)}/play`, { method: "POST" }, { createGuest: true });
}
