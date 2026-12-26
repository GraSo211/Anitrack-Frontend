import { cookies } from "next/headers";

/**
 * Tells the browser whether there is a session. The auth cookie is httpOnly, so client
 * components can't read it; asking here keeps public pages from reading cookies while
 * rendering, which would make every page dynamic. `renew` asks the browser to refresh the
 * session: the backend keeps `session_fresh` for a week after each login or refresh.
 */
export async function GET() {
    const store = await cookies();
    const has = (name: string) => Boolean(store.get(name)?.value);
    return Response.json(
        { authenticated: has("access_token"), renew: has("refresh_token") && !has("session_fresh") },
        { headers: { "Cache-Control": "private, no-store" } }
    );
}
