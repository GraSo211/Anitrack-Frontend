"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { RecapView } from "@/types/user/Recap";

const request = async (year: number, init?: RequestInit): Promise<Response> => {
    const token = (await cookies()).get("access_token")?.value;
    if (!token) redirect("/iniciar-sesion");
    const response = await fetch(`${process.env.BACKEND_URL}/api/v1/recap/${Number(year)}`, {
        ...init,
        headers: { "Content-Type": "application/json", Cookie: `access_token=${token}` },
        cache: "no-store",
    });
    if (response.status === 401) redirect("/iniciar-sesion");
    return response;
};

/** Recap of the signed-in user, or null when that year has none. Throws when the backend fails. */
export const getRecap = async (year: number): Promise<RecapView | null> => {
    const response = await request(year);
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`Error status: ${response.status}`);
    return response.json();
};

/** Keeps which anime belong to the year and returns the recap made with them. */
export const saveRecap = async (year: number, animeIds: number[]): Promise<RecapView> => {
    const response = await request(year, { method: "PUT", body: JSON.stringify({ animeIds }) });
    if (!response.ok) throw new Error(`Error status: ${response.status}`);
    return response.json();
};
