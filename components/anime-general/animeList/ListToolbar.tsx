"use client";
import type { ListSort } from "@/utils/myList";

const SORT_LABELS: Record<ListSort, string> = {
  updated: "Última actualización",
  title: "Título",
  score: "Puntaje",
  progress: "Progreso",
};

const field =
  "h-10 rounded-lg border border-border-default bg-bg-secondary px-3 text-body-sm text-text-primary placeholder:text-text-tertiary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/60";

interface Props {
  query: string;
  sort: ListSort;
  onQueryChange: (query: string) => void;
  onSortChange: (sort: ListSort) => void;
}

export default function ListToolbar({ query, sort, onQueryChange, onSortChange }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <input
        type="search"
        aria-label="Buscar en tu lista"
        placeholder="Buscar en tu lista"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        className={`${field} min-w-0 flex-1 basis-60`}
      />
      <label className="flex items-center gap-2 text-body-sm text-text-secondary">
        Ordenar por
        <select value={sort} onChange={(e) => onSortChange(e.target.value as ListSort)} className={`${field} cursor-pointer`}>
          {(Object.keys(SORT_LABELS) as ListSort[]).map((value) => (
            <option key={value} value={value}>{SORT_LABELS[value]}</option>
          ))}
        </select>
      </label>
    </div>
  );
}
