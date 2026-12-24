import { getAnimesByName } from "@/actions/animes/getAnimesByName";

const SUGGESTIONS_COUNT = 6;

/** Suggestions for the similar animes search; a GET so that the browser can abort it. */
export async function GET(request: Request) {
    const name = new URL(request.url).searchParams.get("name");
    if (!name?.trim()) return new Response(null, { status: 400 });

    const animes = await getAnimesByName(SUGGESTIONS_COUNT, name);
    return animes ? Response.json(animes) : new Response(null, { status: 502 });
}
