import { forwardGameRequest } from "@/utils/games/gameApi";

export async function GET(request: Request) {
    const query = new URL(request.url).searchParams.get("q") ?? "";
    return forwardGameRequest(`/characters?q=${encodeURIComponent(query)}`);
}
