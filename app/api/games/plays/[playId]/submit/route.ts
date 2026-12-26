import { forwardGameRequest } from "@/utils/games/gameApi";

export async function POST(request: Request, { params }: { params: Promise<{ playId: string }> }) {
    const { playId } = await params;
    return forwardGameRequest(`/plays/${encodeURIComponent(playId)}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: await request.text(),
    });
}
