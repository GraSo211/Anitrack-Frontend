import { getAllGenres } from '@/actions/animes/getAllGenres';
import { getAllTags } from '@/actions/animes/getAllTags';
import { getFilteredAnimes } from '@/actions/animes/getFilteredAnimes';
import AnimesPage from '@/components/animes/AnimesPage'
import { CATALOG_PAGE_SIZE, parseAnimeFilters } from '@/utils/animeFilters';
import { openGraph } from '@/utils/openGraph';

const TITLE = "Catálogo de animes";
const DESCRIPTION = "Explora el catálogo completo de animes y filtra por género, temporada, año y estado de emisión para encontrar tu próxima serie favorita.";
import type { Metadata } from 'next'
import React from 'react'

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/animes" },
  openGraph: openGraph({ url: "/animes", title: `${TITLE} | Anitrack`, description: DESCRIPTION }),
}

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
