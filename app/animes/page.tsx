import { getAllGenres } from '@/actions/animes/getAllGenres';
import { getAllTags } from '@/actions/animes/getAllTags';
import { getFilteredAnimes } from '@/actions/animes/getFilteredAnimes';
import AnimesPage from '@/components/animes/AnimesPage'
import { CATALOG_PAGE_SIZE, parseAnimeFilters } from '@/utils/animeFilters';
import { pageMetadata } from "@/utils/pageMetadata";

import type { Metadata } from 'next'
import React from 'react'

export const metadata: Metadata = pageMetadata({
    path: "/animes",
    title: "Catálogo de animes",
    description: "Explorá el catálogo completo de animes y filtrá por género, temporada, año y estado de emisión para encontrar tu próxima serie favorita.",
});

interface Props {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function page({ searchParams }: Props) {
  const filters = parseAnimeFilters(await searchParams);
  const [genres, tags, animes] = await Promise.all([
    getAllGenres(),
    getAllTags(),
    getFilteredAnimes({ cant: CATALOG_PAGE_SIZE, ...filters }),
  ]);
  return (
    <AnimesPage genres={genres} tags={tags} initialFilters={filters} initialAnimes={animes}></AnimesPage>
  )
}
