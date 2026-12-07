"use server";

import { AnimeCharacter, PageResult } from "@/types/anime/AnimeExtras";
import { fetchPeoplePage } from "@/utils/fetchPeoplePage";

export const getAnimeCharacters = async (id: number, page: number): Promise<PageResult<AnimeCharacter> | null> =>
    fetchPeoplePage<PageResult<AnimeCharacter>>("characters", id, page);
