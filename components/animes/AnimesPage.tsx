"use client";
import React, { useState, useEffect, useRef } from 'react';

import { AnimeCard as AnimeCardType } from '@/types/anime/Anime';
import Filters from '@/components/anime-general/filters/Filters';
import { Genre } from '@/types/anime/Genre';
import { Tag } from '@/types/anime/Tag';
import { getFilteredAnimes } from '@/actions/animes/getFilteredAnimes';
import AnimeCard from '@/components/anime-general/horizontal-list/AnimeCard';
import EmptyState from '@/components/general-components/EmptyState';
import Skeleton from '@/components/general-components/Skeleton';
import { FiInbox, FiAlertTriangle } from 'react-icons/fi';
import { AnimeFilters, animeFiltersToQuery, CATALOG_PAGE_SIZE } from '@/utils/animeFilters';

interface Props {
  genres: Genre[] | null;
  tags: Tag[] | null;
  /** Filters read from the URL; the server already fetched `initialAnimes` for them. */
  initialFilters: AnimeFilters;
  initialAnimes: AnimeCardType[] | null;
}

export default function AnimesPage({ genres, tags, initialFilters, initialAnimes }: Props) {
  const [genreSelected, setGenre] = useState<string[]>(initialFilters.genre);
  const [tagSelected, setTag] = useState<string[]>(initialFilters.tag);
  const [yearSelected, setYear] = useState<string>(initialFilters.year);
  const [seasonSelected, setSeason] = useState<string>(initialFilters.season);
  const [statusSelected, setStatus] = useState<string>(initialFilters.status);
  const [filteredAnimes, setFilteredAnimes] = useState<AnimeCardType[]>(initialAnimes ?? []);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(initialAnimes === null);
  // Query whose results are on screen; starts with the one the server already fetched.
  const loadedQuery = useRef(animeFiltersToQuery(initialFilters));

  useEffect(() => {
    const filters: AnimeFilters = { genre: genreSelected, tag: tagSelected, season: seasonSelected, year: yearSelected, status: statusSelected };
    const query = animeFiltersToQuery(filters);
    if (query === loadedQuery.current) return;
    loadedQuery.current = query;
    // Keep the URL shareable without re-running the server component.
    window.history.replaceState(null, '', query ? `?${query}` : window.location.pathname);

    let cancelled = false;
    const fetchAnimes = async () => {
      setIsLoading(true);
      setHasError(false);
      const data = await getFilteredAnimes({ cant: CATALOG_PAGE_SIZE, ...filters });
      if (cancelled) return;
      if (data) {
        setFilteredAnimes(data);
      } else {
        setFilteredAnimes([]);
        setHasError(true);
      }
      setIsLoading(false);
    };
    fetchAnimes();
    return () => {
      cancelled = true;
    };
  }, [genreSelected, tagSelected, seasonSelected, yearSelected, statusSelected]);

  return (
    <div className="min-h-screen">
      <div className="container py-12">
        <h1 className="text-display-md text-text-primary">Animes</h1>
        <p className="mt-1 mb-8 text-body-md text-text-secondary">
          Filtrá el catálogo por género, tag, año, temporada o estado
        </p>

        <Filters genres={genres} tags={tags} genreSelected={genreSelected} tagSelected={tagSelected} yearSelected={yearSelected} seasonSelected={seasonSelected} statusSelected={statusSelected} setGenres={setGenre} setTags={setTag} setYear={setYear} setSeason={setSeason} setStatus={setStatus}  ></Filters>

        {isLoading ? (
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 xl:gap-6">
            {Array.from({ length: 15 }).map((_, i) => (
              <div key={i} className="flex flex-col gap-3">
                <Skeleton className="aspect-[2/3] w-full rounded-xl" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            ))}
          </div>
        ) : hasError ? (
          <EmptyState
            icon={<FiAlertTriangle className="w-8 h-8" />}
            title="No se pudieron cargar los animes"
            description="Ocurrió un problema al buscar el catálogo. Intentá nuevamente más tarde."
            className="mt-6"
          />
        ) : filteredAnimes.length === 0 ? (
          <EmptyState
            icon={<FiInbox className="w-8 h-8" />}
            title="No se encontraron animes"
            description="Probá con otros filtros para ver más resultados."
            className="mt-6"
          />
        ) : (
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 xl:gap-6">
            {filteredAnimes.map((anime) => (
              <AnimeCard key={anime.id} anime={anime} viewTransitionName={`anime-cover-${anime.id}`} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
