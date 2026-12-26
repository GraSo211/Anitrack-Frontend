"use client";

import Link from "next/link";
import { useState } from "react";
import { FiList } from "react-icons/fi";
import Button from "@/components/general-components/Button";
import CoverImageWithFallback from "@/components/general-components/CoverImageWithFallback";
import EmptyState from "@/components/general-components/EmptyState";
import type { RecapOption } from "@/types/user/Recap";
import { normalize } from "@/utils/myList";

const VISIBLE_RESULTS = 24;

interface Props {
  year: number;
  options: RecapOption[];
  saving: boolean;
  failed: boolean;
  onSave: (animeIds: number[]) => void;
  onCancel?: () => void;
}

/** MyAnimeList rarely knows when something was watched, so the owner confirms the year's anime. */
export default function RecapPicker({ year, options, saving, failed, onSave, onCancel }: Props) {
  const [picked, setPicked] = useState(() => new Set(options.filter(({ selected }) => selected).map(({ id }) => id)));
  const [query, setQuery] = useState("");
  // Fixed while picking, so an anime doesn't jump to another section when it is unchecked.
  const [listed, setListed] = useState(() => new Set(options.filter(({ reason, selected }) => reason === "OTHER" && selected).map(({ id }) => id)));

  const sure = options.filter(({ reason }) => reason === "SURE");
  const maybe = options.filter(({ reason }) => reason === "MAYBE");
  const others = options.filter(({ reason }) => reason === "OTHER");
  const wanted = normalize(query);
  const matches = wanted ? others.filter(({ title }) => normalize(title).includes(wanted)) : others.filter(({ id }) => listed.has(id));

  const setAll = (ids: number[], on: boolean) => {
    const next = new Set(picked);
    ids.forEach((id) => (on ? next.add(id) : next.delete(id)));
    setPicked(next);
  };
  const toggle = ({ id, reason }: RecapOption) => {
    setAll([id], !picked.has(id));
    if (reason === "OTHER") setListed(new Set(listed).add(id));
  };

  if (options.length === 0) {
    return (
      <div className="container py-16">
        <EmptyState
          icon={<FiList className="h-10 w-10" />}
          title="Todavía no hay recap"
          description="Marcá al menos un anime como completado en tu lista y volvé a entrar."
          action={<Link href="/mi-lista" className="rounded-md text-body-sm text-accent-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/60">Ir a mi lista</Link>}
        />
      </div>
    );
  }

  const count = picked.size;
  const section = { picked, disabled: saving, onToggle: toggle, onSetAll: setAll };

  return (
    <div className="container flex flex-col gap-10 pt-12 text-text-primary">
      <header className="max-w-2xl">
        <h1 className="text-display-md">¿Qué anime viste en {year}?</h1>
        <p className="mt-3 text-body-md text-text-secondary">
          MyAnimeList casi nunca sabe cuándo terminaste algo, así que confirmalo antes de ver tu recap. Esto no cambia nada en tu lista.
        </p>
      </header>

      <Section {...section} title={`De ${year}`} description={`Terminados o estrenados en ${year}. Sacá los que no correspondan.`} items={sure} />
      <Section {...section} title="¿Estos también?" description={`Los modificaste en ${year}, pero no tienen fecha de fin.`} items={maybe} />

      {others.length > 0 && (
        <section className="flex flex-col gap-4" aria-labelledby="recap-otros">
          <div>
            <h2 id="recap-otros" className="text-heading-md">¿Falta alguno?</h2>
            <p className="mt-1 text-body-sm text-text-secondary">Buscá entre el resto de tus completados.</p>
          </div>
          <input
            type="search"
            aria-label="Buscar en tus completados"
            placeholder="Buscar en tus completados"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-10 w-full max-w-md rounded-lg border border-border-default bg-bg-secondary px-3 text-body-sm text-text-primary placeholder:text-text-tertiary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/60"
          />
          <Grid {...section} items={matches.slice(0, VISIBLE_RESULTS)} />
          {wanted && matches.length === 0 && <p className="text-body-sm text-text-tertiary">No hay animes que coincidan.</p>}
          {matches.length > VISIBLE_RESULTS && <p className="text-body-sm text-text-tertiary">Hay más resultados: escribí un poco más del título.</p>}
        </section>
      )}

      <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center gap-3 border-t border-border-default bg-bg-primary px-4 py-4">
        <Button size="lg" isLoading={saving} disabled={count === 0} onClick={() => onSave([...picked].sort((a, b) => a - b))}>
          {count === 0 ? "Ver mi recap" : `Ver mi recap con ${count} ${count === 1 ? "anime" : "animes"}`}
        </Button>
        {onCancel && <Button size="lg" variant="ghost" disabled={saving} onClick={onCancel}>Cancelar</Button>}
        {failed && <p role="alert" className="text-body-sm text-status-error">No se pudo guardar. Intentá de nuevo.</p>}
      </div>
    </div>
  );
}

interface GridProps {
  items: RecapOption[];
  picked: Set<number>;
  disabled: boolean;
  onToggle: (item: RecapOption) => void;
}

function Section({ title, description, onSetAll, ...grid }: GridProps & {
  title: string;
  description: string;
  onSetAll: (ids: number[], on: boolean) => void;
}) {
  const { items, picked, disabled } = grid;
  if (items.length === 0) return null;
  const all = items.every(({ id }) => picked.has(id));
  return (
    <section className="flex flex-col gap-4" aria-label={title}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-heading-md">{title}</h2>
          <p className="mt-1 text-body-sm text-text-secondary">{description}</p>
        </div>
        <Button size="sm" variant="secondary" disabled={disabled} onClick={() => onSetAll(items.map(({ id }) => id), !all)}>
          {all ? "Desmarcar todos" : "Marcar todos"}
        </Button>
      </div>
      <Grid {...grid} />
    </section>
  );
}

function Grid({ items, picked, disabled, onToggle }: GridProps) {
  return (
    <ul className="grid grid-cols-1 gap-2 empty:hidden sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <li key={item.id}>
          <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-border-default bg-bg-secondary p-2 transition-colors duration-fast hover:border-border-strong has-checked:border-accent-primary has-focus-visible:ring-2 has-focus-visible:ring-accent-primary/60">
            <span className="relative h-14 w-10 shrink-0 overflow-hidden rounded">
              <CoverImageWithFallback src={item.cover ?? "/coverImagePlaceholder.png"} alt="" fill sizes="40px" className="object-cover" />
            </span>
            <span className="line-clamp-2 min-w-0 flex-1 text-body-sm text-text-primary">{item.title}</span>
            <input
              type="checkbox"
              aria-label={item.title}
              checked={picked.has(item.id)}
              disabled={disabled}
              onChange={() => onToggle(item)}
              className="mr-1 h-5 w-5 shrink-0 cursor-pointer accent-accent-primary focus-visible:outline-none"
            />
          </label>
        </li>
      ))}
    </ul>
  );
}
