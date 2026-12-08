"use client";
import React, { useState, useEffect, useRef, useCallback } from 'react';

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
  const [hasMore, setHasMore] = useState((initialAnimes?.length ?? 0) >= CATALOG_PAGE_SIZE);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const page = useRef(1);
  const loadingMore = useRef(false);
  const sentinel = useRef<HTMLDivElement>(null);
  // Query whose results are on screen; starts with the one the server already fetched.
  const loadedQuery = useRef(animeFiltersToQuery(initialFilters));

  useEffect(() => {
    const filters: AnimeFilters = { genre: genreSelected, tag: tagSelected, season: seasonSelected, year: yearSelected, status: statusSelected };
    const query = animeFiltersToQuery(filters);
    if (query === loadedQuery.current) return;
    loadedQuery.current = query;
    page.current = 1;
    loadingMore.current = false;
    setIsLoadingMore(false);
    setHasMore(false);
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
        setHasMore(data.length >= CATALOG_PAGE_SIZE);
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

  const loadMore = useCallback(async () => {
    if (loadingMore.current) return;
    loadingMore.current = true;
    setIsLoadingMore(true);
    const query = loadedQuery.current;
    const nextPage = page.current + 1;
    const filters: AnimeFilters = { genre: genreSelected, tag: tagSelected, season: seasonSelected, year: yearSelected, status: statusSelected };
    const data = await getFilteredAnimes({ cant: CATALOG_PAGE_SIZE, page: nextPage, ...filters });
    // The filters changed while this request was in flight: its results no longer apply.
    if (query !== loadedQuery.current) return;
    loadingMore.current = false;
    setIsLoadingMore(false);
    if (!data) {
      setHasMore(false);
      return;
    }
    page.current = nextPage;
    setFilteredAnimes((prev) => {
      const seen = new Set(prev.map((a) => a.id));
      return [...prev, ...data.filter((a) => !seen.has(a.id))];
    });
    if (data.length < CATALOG_PAGE_SIZE) setHasMore(false);
  }, [genreSelected, tagSelected, seasonSelected, yearSelected, statusSelected]);

  const canLoadMore = hasMore && !isLoading && !hasError;
  useEffect(() => {
    const node = sentinel.current;
    if (!canLoadMore || !node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) loadMore();
      },
      { rootMargin: '600px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [canLoadMore, loadMore, filteredAnimes.length]);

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

        {canLoadMore && (
          <div ref={sentinel} aria-hidden={!isLoadingMore} className="mt-6 flex justify-center py-6">
            {isLoadingMore && <span role="status" className="text-body-sm text-text-tertiary">Cargando más animes…</span>}
          </div>
        )}
      </div>
    </div>
  );
}
