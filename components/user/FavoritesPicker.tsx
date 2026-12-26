"use client";

import { useState } from "react";
import { FiPlus, FiX } from "react-icons/fi";
import type { EnrichedAnimeItem } from "@/actions/anime-list/getAnimeListEnriched";
import Button from "@/components/general-components/Button";
import CoverImageWithFallback from "@/components/general-components/CoverImageWithFallback";
import { matchesTitle, sortList } from "@/utils/myList";

const MAX_FAVORITES = 6;
const VISIBLE_OPTIONS = 12;

interface Props {
  animeList: EnrichedAnimeItem[];
  favorites: number[];
  saving: boolean;
  onSave: (favorites: number[]) => void;
  onCancel: () => void;
}

/** Picks the anime a public profile shows first. They appear in the order they were picked. */
export default function FavoritesPicker({ animeList, favorites, saving, onSave, onCancel }: Props) {
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState(() =>
    favorites.flatMap((id) => animeList.find((item) => item.id === id) ?? []),
  );

  // The backend leaves adult anime out of public profiles.
  const options = sortList(
    animeList.filter((item) => !item.genres.includes("Hentai") && !picked.includes(item) && matchesTitle(item, query)),
    "score",
  ).slice(0, VISIBLE_OPTIONS);
  const full = picked.length >= MAX_FAVORITES;

  return (
    <div className="flex flex-col gap-4 border-t border-border-subtle pt-4">
      <p className="text-body-sm text-text-secondary">
        Elegí hasta {MAX_FAVORITES}, en el orden en que querés que aparezcan. Sin favoritos se muestran tus mejor puntuados.
      </p>

      {picked.length > 0 && (
        <ol className="grid grid-cols-1 gap-2 sm:grid-cols-2" aria-label="Favoritos elegidos">
          {picked.map((item) => (
            <li key={item.id}>
              <AnimeButton item={item} action="Quitar" disabled={saving} onClick={() => setPicked(picked.filter((other) => other !== item))} />
            </li>
          ))}
        </ol>
      )}

      <input
        type="search"
        aria-label="Buscar en tu lista"
        placeholder="Buscar en tu lista"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className="h-10 rounded-lg border border-border-default bg-bg-tertiary px-3 text-body-sm text-text-primary placeholder:text-text-tertiary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/60"
      />
      {options.length > 0 ? (
        <ul className="grid max-h-80 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2" aria-label="Animes de tu lista">
          {options.map((item) => (
            <li key={item.id}>
              <AnimeButton item={item} action="Agregar" disabled={saving || full} onClick={() => setPicked([...picked, item])} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-body-sm text-text-tertiary">No hay animes que coincidan.</p>
      )}

      <div className="flex gap-2">
        <Button size="sm" isLoading={saving} onClick={() => onSave(picked.map((item) => item.id))}>Guardar favoritos</Button>
        <Button size="sm" variant="ghost" disabled={saving} onClick={onCancel}>Cancelar</Button>
      </div>
    </div>
  );
}

function AnimeButton({ item, action, disabled, onClick }: {
  item: EnrichedAnimeItem;
  action: "Agregar" | "Quitar";
  disabled: boolean;
  onClick: () => void;
}) {
  const Icon = action === "Agregar" ? FiPlus : FiX;
  return (
    <button
      type="button"
      aria-label={`${action} ${item.title}`}
      disabled={disabled}
      onClick={onClick}
      className="flex w-full cursor-pointer items-center gap-3 rounded-lg border border-border-default bg-bg-tertiary p-2 text-left transition-colors duration-fast hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent-primary/60 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <span className="relative h-14 w-10 shrink-0 overflow-hidden rounded">
        <CoverImageWithFallback src={item.mainPicture?.large ?? "/coverImagePlaceholder.png"} alt="" fill sizes="40px" className="object-cover" />
      </span>
      <span className="line-clamp-2 min-w-0 flex-1 text-body-sm text-text-primary">{item.title}</span>
      <Icon className="h-4 w-4 shrink-0 text-text-tertiary" aria-hidden="true" />
    </button>
  );
}
