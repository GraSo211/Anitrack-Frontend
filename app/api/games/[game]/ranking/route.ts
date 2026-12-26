import { forwardGameRequest } from "@/utils/games/gameApi";

export async function GET(request: Request, { params }: { params: Promise<{ game: string }> }) {
    const { game } = await params;
    const period = new URL(request.url).searchParams.get("period") ?? "hoy";
    return forwardGameRequest(`/${encodeURIComponent(game)}/ranking?period=${encodeURIComponent(period)}`);
}
