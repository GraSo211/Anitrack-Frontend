"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { clsx } from "clsx";
import { FiAlertTriangle, FiInbox, FiSearch, FiX } from "react-icons/fi";
import Button from "@/components/general-components/Button";
import EmptyState from "@/components/general-components/EmptyState";
import RecommendationRow from "@/components/recommendations/RecommendationRow";
import RecommendationRowSkeleton from "@/components/recommendations/RecommendationRowSkeleton";
import type { AnimeCard, AnimesByName } from "@/types/anime/Anime";

const DEBOUNCE_MS = 300;

type Suggestions =
  | { status: "idle" | "loading" | "error" }
  | { status: "done"; items: AnimesByName[] };

type Similar =
  | { status: "loading"; title: string; id: number }
  | { status: "error"; title: string; id: number }
  | { status: "done"; title: string; id: number; items: AnimeCard[] };

/** Null on any failure, including an abort. */
const getJson = <T,>(url: string, signal: AbortSignal): Promise<T | null> =>
  fetch(url, { signal })
    .then((response): Promise<T> | null => (response.ok ? response.json() : null))
    .catch(() => null);

const titleOf = (anime: AnimesByName) => anime.title.english || anime.title.romaji || "Sin título";

export default function SimilarAnimeSearch() {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestions>({ status: "idle" });
  const [similar, setSimilar] = useState<Similar | null>(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [isOpen, setIsOpen] = useState(false);

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Starting a request of a kind aborts the previous one, whose response is then ignored.
  const suggestionsRequest = useRef<AbortController | null>(null);
  const similarRequest = useRef<AbortController | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsHeadingRef = useRef<HTMLHeadingElement>(null);

  const items = suggestions.status === "done" ? suggestions.items : [];
  const showList = isOpen && items.length > 0;

  const cancelSuggestions = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    suggestionsRequest.current?.abort();
  };

  const fetchSuggestions = async (value: string) => {
    const controller = new AbortController();
    suggestionsRequest.current = controller;
    const params = new URLSearchParams({ name: value });
    const result = await getJson<AnimesByName[]>(`/api/animes/search?${params.toString()}`, controller.signal);
    if (controller.signal.aborted) return;
    setSuggestions(result ? { status: "done", items: result } : { status: "error" });
  };

  const handleChange = (value: string) => {
    setQuery(value);
    setActiveIndex(-1);
    cancelSuggestions();

    if (!value.trim()) {
      setSuggestions({ status: "idle" });
      setIsOpen(false);
      return;
    }

    // The previous suggestions belong to another text: they must not stay selectable.
    setSuggestions({ status: "loading" });
    setIsOpen(true);
    timeoutRef.current = setTimeout(() => fetchSuggestions(value), DEBOUNCE_MS);
  };

  const retrySuggestions = () => {
    setSuggestions({ status: "loading" });
    setIsOpen(true);
    cancelSuggestions();
    fetchSuggestions(query);
    inputRef.current?.focus();
  };

  const clearSearch = () => {
    cancelSuggestions();
    setQuery("");
    setSuggestions({ status: "idle" });
    setActiveIndex(-1);
    setIsOpen(false);
  };

  const loadSimilar = async (id: number, title: string) => {
    similarRequest.current?.abort();
    const controller = new AbortController();
    similarRequest.current = controller;
    setSimilar({ status: "loading", id, title });
    const result = await getJson<AnimeCard[]>(`/api/animes/${id}/similar`, controller.signal);
    if (controller.signal.aborted) return;
    setSimilar(result ? { status: "done", id, title, items: result } : { status: "error", id, title });
  };

  const select = (anime: AnimesByName) => {
    clearSearch();
    setQuery(titleOf(anime));
    loadSimilar(anime.id, titleOf(anime));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      clearSearch();
      return;
    }
    if (!showList) return;

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActiveIndex((prev) => Math.min(prev + 1, items.length - 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActiveIndex((prev) => Math.max(prev - 1, -1));
        break;
      case "Enter":
        e.preventDefault();
        select(items[Math.max(activeIndex, 0)]);
        break;
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      suggestionsRequest.current?.abort();
      similarRequest.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (activeIndex < 0) return;
    document.getElementById(`similar-search-result-${activeIndex}`)?.scrollIntoView?.({ block: "nearest" });
  }, [activeIndex]);

  const suggestionsMessage =
    suggestions.status === "loading"
      ? "Buscando animes…"
      : suggestions.status === "error"
        ? "No pudimos buscar animes."
        : suggestions.status === "done"
          ? items.length === 0
            ? "Sin sugerencias. Probá con otro título."
            : `${items.length} sugerencias`
          : "";

  const similarMessage = !similar
    ? ""
    : similar.status === "loading"
      ? `Buscando animes similares a ${similar.title}…`
      : similar.status === "error"
        ? `No pudimos cargar los similares a ${similar.title}.`
        : similar.items.length === 0
          ? `No encontramos animes similares a ${similar.title}.`
          : `${similar.items.length} animes similares a ${similar.title}`;

  return (
    <div className="container min-w-0">
      <div className="mb-6">
        <h2 className="text-heading-xl text-text-primary">Buscá animes similares</h2>
        <p id="similar-search-help" className="mt-1 text-body-md text-text-secondary">
          Escribí un anime que te haya gustado, por ejemplo «re zero», y elegí una sugerencia.
        </p>
      </div>

      <div ref={wrapperRef} className="relative max-w-lg">
        <div className="flex h-12 items-center gap-2 rounded-xl border border-border-default bg-bg-tertiary px-3 transition-colors duration-fast hover:border-border-strong focus-within:border-accent-primary focus-within:ring-2 focus-within:ring-accent-primary/20">
          <FiSearch className="h-5 w-5 shrink-0 text-text-muted" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            value={query}
            onChange={(e) => handleChange(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => items.length > 0 && setIsOpen(true)}
            onBlur={() => {
              setIsOpen(false);
              setActiveIndex(-1);
            }}
            aria-label="Anime del que querés ver similares"
            aria-describedby="similar-search-help"
            aria-autocomplete="list"
            aria-expanded={showList}
            aria-controls={showList ? "similar-search-results" : undefined}
            aria-activedescendant={showList && activeIndex >= 0 ? `similar-search-result-${activeIndex}` : undefined}
            autoComplete="off"
            className="w-full bg-transparent text-body-sm text-text-primary placeholder:text-text-muted focus:outline-none shadow-none!"
            placeholder="Ej.: re zero"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                clearSearch();
                inputRef.current?.focus();
              }}
              aria-label="Borrar anime buscado"
              className="rounded-md p-1 text-text-muted hover:bg-bg-quaternary hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/30"
            >
              <FiX className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {showList && (
          <ul
            id="similar-search-results"
            role="listbox"
            aria-label="Sugerencias"
            className="absolute inset-x-0 top-full z-40 mt-1 max-h-112 divide-y divide-border-subtle overflow-y-auto rounded-xl border border-border-default bg-bg-secondary shadow-xl animate-fade-in"
          >
            {items.map((anime, index) => (
              <li
                key={anime.id}
                id={`similar-search-result-${index}`}
                role="option"
                aria-selected={index === activeIndex}
                // Keeps the focus on the input so that blur does not close the list before the click.
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => select(anime)}
                className={clsx(
                  "flex cursor-pointer items-center gap-3 p-3 transition-colors",
                  index === activeIndex ? "bg-accent-primary-subtle" : "hover:bg-bg-tertiary"
                )}
              >
                <div className="relative aspect-[2/3] w-12 shrink-0 overflow-hidden rounded-lg bg-bg-tertiary">
                  <Image
                    src={anime.coverImage?.extraLarge || "/coverImagePlaceholder.png"}
                    alt=""
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-body-sm font-medium text-text-primary">
                    {anime.title.romaji || titleOf(anime)}
                  </span>
                  {anime.title.english && (
                    <span className="truncate text-caption text-text-tertiary">{anime.title.english}</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div role="status" aria-live="polite" className="sr-only">
        {suggestionsMessage}
      </div>
      {(suggestions.status === "loading" || suggestions.status === "error" || (suggestions.status === "done" && items.length === 0)) && (
        <div className="mt-2 flex flex-wrap items-center gap-3 text-body-sm text-text-secondary">
          <span aria-hidden="true">{suggestionsMessage}</span>
          {suggestions.status === "error" && (
            <Button variant="secondary" size="sm" onClick={retrySuggestions}>
              Reintentar
            </Button>
          )}
        </div>
      )}

      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {similarMessage}
      </div>
      {similar && (
        <div className="mt-8" aria-busy={similar.status === "loading"}>
          <h3 ref={resultsHeadingRef} tabIndex={-1} className="mb-4 text-heading-md text-text-primary">Similares a {similar.title}</h3>
          {similar.status === "loading" ? (
            <RecommendationRowSkeleton />
          ) : similar.status === "error" ? (
            <EmptyState
              icon={<FiAlertTriangle className="h-8 w-8" />}
              title="No se pudieron cargar los similares"
              description="Ocurrió un problema. Probá de nuevo."
              action={
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    // This button unmounts while loading; keep the keyboard focus on the results.
                    resultsHeadingRef.current?.focus();
                    loadSimilar(similar.id, similar.title);
                  }}
                >
                  Reintentar
                </Button>
              }
            />
          ) : similar.items.length === 0 ? (
            <EmptyState
              icon={<FiInbox className="h-8 w-8" />}
              title="No hay animes similares"
              description="Todavía no tenemos sugerencias para este anime. Probá con otro."
            />
          ) : (
            <RecommendationRow
              key={similar.id}
              items={similar.items.map((anime) => ({ anime, becauseOf: [] }))}
              headingLevel="h4"
            />
          )}
        </div>
      )}
    </div>
  );
}
