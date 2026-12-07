"use server";

import { StaffMember, PageResult } from "@/types/anime/AnimeExtras";

export const getAnimeStaff = async (id: number, page: number): Promise<PageResult<StaffMember> | null> => {
    if (!process.env.BACKEND_URL) {
        console.error("BACKEND_URL no está definida");
        return null;
    }
    try {
        const response = await fetch(`${process.env.BACKEND_URL}/api/v1/anime/${id}/staff?page=${page}`, {
            method: "GET",
            next: {
                revalidate: 86400, // 1 día
            },
        });

        if (response.status === 404) {
            return null;
        }
        if (!response.ok) {
            throw new Error(`Error status: ${response.status}`);
        }

        return (await response.json()) as PageResult<StaffMember>;
    } catch (error) {
        console.error("Fallo de fetch getAnimeStaff:", error);
        throw error;
    }
};
