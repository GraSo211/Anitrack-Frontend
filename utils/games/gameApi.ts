import { cookies } from "next/headers";

const GUEST_COOKIE = "game_guest";
const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const YEAR_SECONDS = 60 * 60 * 24 * 365;
const HEADERS = { "Cache-Control": "private, no-store" };

interface Options {
    /** Crea un invitado si no hay ninguno. Solo al empezar a jugar: mirar no registra a nadie. */
    createGuest?: boolean;
    /** Deja que el navegador guarde la respuesta, si salió bien, según indique el backend. */
    cacheable?: boolean;
}

/**
 * Forwards a request from a Route Handler to the games API with the player's identity: the
 * session token and an anonymous id, which lets the backend hand today's guest plays over to
 * the account after logging in.
 */
export async function forwardGameRequest(path: string, init: RequestInit = {}, { createGuest = false, cacheable = false }: Options = {}): Promise<Response> {
    const store = await cookies();
    const token = store.get("access_token")?.value;
    const stored = store.get(GUEST_COOKIE)?.value;
    let guest = stored && UUID.test(stored) ? stored : undefined;
    if (!guest && createGuest) {
        guest = crypto.randomUUID();
        store.set(GUEST_COOKIE, guest, {
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
            path: "/",
            maxAge: YEAR_SECONDS,
        });
    }

    const headers = new Headers(init.headers);
    if (token) headers.set("Cookie", `access_token=${token}`);
    if (guest) headers.set("X-Guest-Id", guest);

    try {
        const response = await fetch(`${process.env.BACKEND_URL}/api/v1/games${path}`, { ...init, headers, cache: "no-store" });
        const cacheControl = cacheable && response.ok ? response.headers.get("Cache-Control") : null;
        return new Response(response.body, {
            status: response.status,
            headers: {
                "Cache-Control": cacheControl ?? HEADERS["Cache-Control"],
                "Content-Type": response.headers.get("Content-Type") ?? "application/json",
                "X-Content-Type-Options": "nosniff",
            },
        });
    } catch (error) {
        console.error("Fallo de fetch en juegos:", error);
        return Response.json({ error: "Los juegos no responden" }, { status: 502, headers: HEADERS });
    }
}
