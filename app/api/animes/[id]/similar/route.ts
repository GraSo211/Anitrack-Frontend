import { getSimilarAnimes } from "@/actions/animes/getSimilarAnimes";

const SIMILAR_COUNT = 12;

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    if (!/^\d+$/.test(id)) return new Response(null, { status: 400 });

    const animes = await getSimilarAnimes(Number(id), SIMILAR_COUNT);
    return animes ? Response.json(animes) : new Response(null, { status: 502 });
}
