import { forwardGameRequest } from "@/utils/games/gameApi";

export async function GET() {
    return forwardGameRequest("/today");
}
