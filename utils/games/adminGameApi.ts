import { cookies } from "next/headers";

/** Petición al panel de juegos con la sesión del admin; `null` si no hay sesión o falla la conexión. */
export async function adminGameRequest(path: string, init: RequestInit = {}): Promise<Response | null> {
    const token = (await cookies()).get("access_token")?.value;
    if (!token) return null;
    try {
        return await fetch(`${process.env.BACKEND_URL}/api/v1/admin/games${path}`, {
            ...init,
            headers: { "Content-Type": "application/json", Cookie: `access_token=${token}` },
            cache: "no-store",
        });
    } catch (error) {
        console.error("Fallo de fetch en el panel de juegos:", error);
        return null;
    }
}
