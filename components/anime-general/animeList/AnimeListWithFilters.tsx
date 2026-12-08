"use client";
import React, { useState, useMemo } from 'react';
import { Genre } from '@/types/anime/Genre';
import { Tag } from '@/types/anime/Tag';
import type { Status } from '@/types/anime/Anime';
import type { EnrichedAnimeList } from '@/actions/anime-list/getAnimeListEnriched';
import Filters from '@/components/anime-general/filters/Filters';
import EmptyState from '@/components/general-components/EmptyState';
import Button from '@/components/general-components/Button';
import CsvImportPanel from '@/components/anime-general/animeList/import/CsvImportPanel';
import MyListCard from '@/components/anime-general/animeList/MyListCard';
import { LIST_STATUS_LABELS, LIST_STATUS_ORDER } from '@/components/anime-general/animeList/listStatus';
import { FiInbox, FiUpload } from 'react-icons/fi';

interface Props {
  animeList: EnrichedAnimeList;
  genres: Genre[] | null;
  tags: Tag[] | null;
  initialListStatus?: Status | null;
}

export default function AnimeListWithFilters({ animeList, genres, tags, initialListStatus = null }: Props) {
  const [genreSelected, setGenre] = useState<string[]>([]);
  const [tagSelected, setTag] = useState<string[]>([]);
  const [yearSelected, setYear] = useState<string>('');
  const [seasonSelected, setSeason] = useState<string>('');
  const [statusSelected, setStatus] = useState<string>('');
  const [listStatus, setListStatus] = useState<Status | null>(initialListStatus);
  const [importOpen, setImportOpen] = useState(false);

  const countByStatus = useMemo(() => {
    const counts = new Map<Status, number>();
    for (const item of animeList.animeList) {
      counts.set(item.status, (counts.get(item.status) ?? 0) + 1);
    }
    return counts;
  }, [animeList.animeList]);

  const selectListStatus = (next: Status | null) => {
    setListStatus(next);
    const url = new URL(window.location.href);
    if (next) url.searchParams.set('status', next);
    else url.searchParams.delete('status');
    window.history.replaceState(null, '', url);
  };

  const filteredItems = useMemo(() => {
    return animeList.animeList.filter((item) => {
      if (listStatus && item.status !== listStatus) return false;

      if (genreSelected.length > 0) {
        const hasGenre = genreSelected.some((g) =>
          item.genres.some((ig) => ig.toLowerCase() === g.toLowerCase())
        );
        if (!hasGenre) return false;
      }

      if (tagSelected.length > 0) {
        const itemTags = (item.tags ?? []).map((t) => t.toLowerCase());
        if (!tagSelected.some((t) => itemTags.includes(t.toLowerCase()))) return false;
      }

      if (seasonSelected && item.season !== seasonSelected) return false;
      if (yearSelected && item.seasonYear?.toString() !== yearSelected) return false;
      if (statusSelected && item.animeStatus !== statusSelected) return false;

      return true;
    });
  }, [animeList.animeList, listStatus, genreSelected, tagSelected, seasonSelected, yearSelected, statusSelected]);

  const total = animeList.animeList.length;
  const tabs: { value: Status | null; label: string; count: number }[] = [
    { value: null, label: 'Todos', count: total },
    ...LIST_STATUS_ORDER.map((s) => ({ value: s, label: LIST_STATUS_LABELS[s], count: countByStatus.get(s) ?? 0 })),
  ];

  return (
    <div className="container py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-display-md text-text-primary">Mi lista</h1>
          <p className="mt-1 font-mono text-body-sm text-text-tertiary tabular-nums">
            {total} {total === 1 ? 'anime' : 'animes'}
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<FiUpload className="w-4 h-4" />}
          onClick={() => setImportOpen(true)}
        >
          Importar CSV
        </Button>
      </div>

      <div
        role="group"
        aria-label="Estado en tu lista"
        className="mt-8 flex gap-1 overflow-x-auto border-b border-border-default"
      >
        {tabs.map((tab) => {
          const active = listStatus === tab.value;
          return (
            <button
              key={tab.value ?? 'all'}
              type="button"
              aria-pressed={active}
              onClick={() => selectListStatus(tab.value)}
              className={`relative -mb-px flex h-10 shrink-0 items-center gap-2 border-b-2 px-3 text-body-sm transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/60 rounded-t-md ${
                active
                  ? 'border-accent-primary text-text-primary'
                  : 'border-transparent text-text-tertiary hover:text-text-secondary'
              }`}
            >
              {tab.label}
              <span className={`font-mono text-caption tabular-nums ${active ? 'text-text-secondary' : 'text-text-muted'}`}>
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-6">
        <Filters
          genres={genres}
          tags={tags}
          genreSelected={genreSelected}
          tagSelected={tagSelected}
          yearSelected={yearSelected}
          seasonSelected={seasonSelected}
          statusSelected={statusSelected}
          setGenres={setGenre}
          setTags={setTag}
          setYear={setYear}
          setSeason={setSeason}
          setStatus={setStatus}
        />
      </div>

      {filteredItems.length === 0 ? (
        <EmptyState
          icon={<FiInbox className="w-8 h-8" />}
          title="Sin resultados"
          description={
            listStatus && (countByStatus.get(listStatus) ?? 0) === 0
              ? 'Todavía no tenés animes con ese estado.'
              : 'No hay animes en tu lista que coincidan con esos filtros.'
          }
          className="mt-6"
        />
      ) : (
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-4 xl:gap-6">
          {filteredItems.map((anime) => (
            <MyListCard key={anime.id} anime={anime} />
          ))}
        </div>
      )}

      <CsvImportPanel isOpen={importOpen} onClose={() => setImportOpen(false)} />
    </div>
  );
}
