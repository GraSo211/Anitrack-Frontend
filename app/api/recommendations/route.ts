import { cookies } from "next/headers";
import { fetchRecommendations } from "@/actions/recommendations/fetchRecommendations";

const HOME_RECOMMENDATIONS_COUNT = 12;
const HEADERS = { "Cache-Control": "private, no-store" };

/**
 * Recommendations for the home page. A Route Handler and not a server action because
 * Next runs actions one at a time per client, and a slow one would queue the searches.
 */
export async function GET() {
    const token = (await cookies()).get("access_token")?.value;
    const result = token ? await fetchRecommendations(token, HOME_RECOMMENDATIONS_COUNT) : "unauthorized";

    if (result === "unauthorized") return new Response(null, { status: 401, headers: HEADERS });
    if (!result) return new Response(null, { status: 502, headers: HEADERS });
    return Response.json(result, { headers: HEADERS });
}
