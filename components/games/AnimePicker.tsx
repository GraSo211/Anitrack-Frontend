"use client";

import { useEffect, useId, useRef, useState } from "react";
import { clsx } from "clsx";
import type { AnimeOption } from "@/types/games/Game";

interface AnimePickerProps {
    label: string;
    value: AnimeOption | null;
    onChange: (anime: AnimeOption | null) => void;
    disabled?: boolean;
    /** Oculta la etiqueta a la vista; los lectores de pantalla la siguen leyendo. */
    hideLabel?: boolean;
    placeholder?: string;
}

const DEBOUNCE_MS = 200;

/** Buscador con autocompletado sobre el catálogo de juegos: solo vale lo que se elige de la lista. */
export default function AnimePicker({ label, value, onChange, disabled, hideLabel, placeholder = "Escribí un anime…" }: AnimePickerProps) {
    const id = useId();
    const [text, setText] = useState("");
    const [options, setOptions] = useState<AnimeOption[] | null>(null);
    const [active, setActive] = useState(-1);
    const search = useRef<{ timer?: ReturnType<typeof setTimeout>; request?: AbortController }>({});

    const cancelSearch = () => {
        clearTimeout(search.current.timer);
        search.current.request?.abort();
    };
    useEffect(() => cancelSearch, []);

    const close = () => {
        cancelSearch();
        setOptions(null);
        setActive(-1);
    };

    const handleChange = (next: string) => {
        cancelSearch();
        setText(next);
        setActive(-1);
        if (value) onChange(null);
        if (next.trim().length < 2) {
            setOptions(null);
            return;
        }
        const request = new AbortController();
        search.current = {
            request,
            timer: setTimeout(async () => {
                try {
                    const response = await fetch(`/api/games/catalog?q=${encodeURIComponent(next.trim())}`, { signal: request.signal });
                    const found: AnimeOption[] = response.ok ? await response.json() : [];
                    if (!request.signal.aborted) setOptions(found);
                } catch {
                    if (!request.signal.aborted) setOptions(null);
                }
            }, DEBOUNCE_MS),
        };
    };

    const choose = (anime: AnimeOption) => {
        setText(anime.title);
        onChange(anime);
        close();
    };

    const handleKeyDown = (event: React.KeyboardEvent) => {
        // sin un anime elegido, Enter enviaría el formulario con la respuesta vacía
        if (event.key === "Enter" && !value) event.preventDefault();
        if (!options?.length) return;
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            const step = event.key === "ArrowDown" ? 1 : -1;
            setActive((current) => (current + step + options.length) % options.length);
        } else if (event.key === "Enter" && active >= 0) {
            choose(options[active]);
        } else if (event.key === "Escape") {
            event.preventDefault();
            close();
        }
    };

    return (
        <div className="relative w-full">
            <label htmlFor={id} className={hideLabel ? "sr-only" : "mb-1 block text-caption text-text-secondary"}>
                {label}
            </label>
            <input
                id={id}
                type="text"
                role="combobox"
                aria-autocomplete="list"
                aria-expanded={options !== null}
                aria-controls={`${id}-list`}
                aria-activedescendant={active >= 0 ? `${id}-${active}` : undefined}
                autoComplete="off"
                spellCheck={false}
                maxLength={80}
                // al vaciarse la elección desde afuera (ronda nueva) manda lo escrito
                value={value?.title ?? text}
                placeholder={placeholder}
                disabled={disabled}
                onChange={(event) => handleChange(event.target.value)}
                onKeyDown={handleKeyDown}
                onBlur={close}
                className={clsx(
                    "h-12 w-full rounded-lg border bg-bg-tertiary px-3 text-body-md text-text-primary placeholder:text-text-muted",
                    "transition-colors duration-fast focus:outline-none focus-visible:border-accent-primary focus-visible:ring-2 focus-visible:ring-accent-primary/30",
                    "disabled:opacity-60",
                    value ? "border-accent-primary" : "border-border-strong"
                )}
            />
            {options && (
                <ul
                    id={`${id}-list`}
                    role="listbox"
                    aria-label={label}
                    className="absolute inset-x-0 top-full z-30 mt-1 max-h-72 overflow-y-auto rounded-lg border border-border-strong bg-bg-secondary py-1 shadow-lg"
                >
                    {options.map((anime, index) => (
                        <li
                            key={anime.id}
                            id={`${id}-${index}`}
                            role="option"
                            aria-selected={index === active}
                            ref={index === active ? (node) => node?.scrollIntoView?.({ block: "nearest" }) : undefined}
                            // mousedown quitaría el foco del campo y cerraría la lista antes del click
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => choose(anime)}
                            className={clsx("cursor-pointer px-3 py-2", index === active ? "bg-accent-primary-subtle" : "hover:bg-bg-tertiary")}
                        >
                            <span className="block text-body-sm text-text-primary">
                                {anime.title}
                                {anime.year && <span className="text-text-tertiary"> ({anime.year})</span>}
                            </span>
                            {anime.english && anime.english !== anime.title && (
                                <span className="block text-caption text-text-tertiary">{anime.english}</span>
                            )}
                        </li>
                    ))}
                </ul>
            )}
            <p role="status" className={options?.length === 0 ? "mt-1 text-caption text-text-tertiary" : "sr-only"}>
                {options?.length === 0 ? "No encontramos ese anime" : options ? `${options.length} opciones` : ""}
            </p>
        </div>
    );
}
