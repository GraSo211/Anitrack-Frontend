"use server";

import { StaffMember, PageResult } from "@/types/anime/AnimeExtras";
import { fetchPeoplePage } from "@/utils/fetchPeoplePage";

export const getAnimeStaff = async (id: number, page: number): Promise<PageResult<StaffMember> | null> =>
    fetchPeoplePage<PageResult<StaffMember>>("staff", id, page);
