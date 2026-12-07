import { cookies } from "next/headers";

/**
 * Tells the browser whether there is a session. The auth cookie is httpOnly, so client
 * components can't read it; asking here keeps public pages from reading cookies while
 * rendering, which would make every page dynamic.
 */
export async function GET() {
    const token = (await cookies()).get("access_token")?.value;
    return Response.json(
        { authenticated: Boolean(token) },
        { headers: { "Cache-Control": "private, no-store" } }
    );
}
