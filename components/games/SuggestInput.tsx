"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { clsx } from "clsx";

interface SuggestInputProps<T> {
    label: string;
    /** Lo escrito. */
    text: string;
    onTextChange: (text: string) => void;
    onChoose: (option: T) => void;
    /** Ruta que devuelve las opciones; se le agrega lo escrito. */
    source: string;
    optionKey: (option: T) => string | number;
    renderOption: (option: T) => ReactNode;
    /** Qué decir cuando no hay opciones; sin esto no se dice nada. */
    emptyMessage?: string;
    /** Enter sin una opción marcada no envía el formulario. */
    blockEnter?: boolean;
    highlighted?: boolean;
    disabled?: boolean;
    /** Oculta la etiqueta a la vista; los lectores de pantalla la siguen leyendo. */
    hideLabel?: boolean;
    placeholder?: string;
}

const DEBOUNCE_MS = 200;

/** Campo de texto que sugiere opciones del servidor mientras se escribe. */
export default function SuggestInput<T>({
    label, text, onTextChange, onChoose, source, optionKey, renderOption, emptyMessage, blockEnter, highlighted, disabled, hideLabel, placeholder,
}: SuggestInputProps<T>) {
    const id = useId();
    const [options, setOptions] = useState<T[] | null>(null);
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
        setActive(-1);
        onTextChange(next);
        if (next.trim().length < 2) {
            setOptions(null);
            return;
        }
        const request = new AbortController();
        search.current = {
            request,
            timer: setTimeout(async () => {
                try {
                    const response = await fetch(`${source}?q=${encodeURIComponent(next.trim())}`, { signal: request.signal });
                    const found: T[] = response.ok ? await response.json() : [];
                    if (!request.signal.aborted) setOptions(found);
                } catch {
                    if (!request.signal.aborted) setOptions(null);
                }
            }, DEBOUNCE_MS),
        };
    };

    const choose = (option: T) => {
        onChoose(option);
        close();
    };

    const handleKeyDown = (event: React.KeyboardEvent) => {
        if (event.key === "Enter" && blockEnter) event.preventDefault();
        if (!options?.length) return;
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            const step = event.key === "ArrowDown" ? 1 : -1;
            // sin ninguna marcada, flecha arriba va a la última
            setActive((current) => (current < 0 && step < 0 ? options.length - 1 : (current + step + options.length) % options.length));
        } else if (event.key === "Enter" && active >= 0) {
            event.preventDefault();
            choose(options[active]);
        } else if (event.key === "Escape") {
            event.preventDefault();
            close();
        }
    };

    const showList = options !== null && (options.length > 0 || emptyMessage !== undefined);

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
                aria-expanded={showList}
                aria-controls={`${id}-list`}
                aria-activedescendant={active >= 0 ? `${id}-${active}` : undefined}
                autoComplete="off"
                spellCheck={false}
                maxLength={80}
                value={text}
                placeholder={placeholder}
                disabled={disabled}
                onChange={(event) => handleChange(event.target.value)}
                onKeyDown={handleKeyDown}
                onBlur={close}
                className={clsx(
                    "h-12 w-full rounded-lg border bg-bg-tertiary px-3 text-body-md text-text-primary placeholder:text-text-muted",
                    "transition-colors duration-fast focus:outline-none focus-visible:border-accent-primary focus-visible:ring-2 focus-visible:ring-accent-primary/30",
                    "disabled:opacity-60",
                    highlighted ? "border-accent-primary" : "border-border-strong"
                )}
            />
            {showList && (
                <ul
                    id={`${id}-list`}
                    role="listbox"
                    aria-label={label}
                    className="absolute inset-x-0 top-full z-30 mt-1 max-h-72 overflow-y-auto rounded-lg border border-border-strong bg-bg-secondary py-1 shadow-lg"
                >
                    {options.map((option, index) => (
                        <li
                            key={optionKey(option)}
                            id={`${id}-${index}`}
                            role="option"
                            aria-selected={index === active}
                            ref={index === active ? (node) => node?.scrollIntoView?.({ block: "nearest" }) : undefined}
                            // mousedown quitaría el foco del campo y cerraría la lista antes del click
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => choose(option)}
                            className={clsx("cursor-pointer px-3 py-2", index === active ? "bg-accent-primary-subtle" : "hover:bg-bg-tertiary")}
                        >
                            {renderOption(option)}
                        </li>
                    ))}
                </ul>
            )}
            <p role="status" className={emptyMessage && options?.length === 0 ? "mt-1 text-caption text-text-tertiary" : "sr-only"}>
                {options?.length === 0 ? emptyMessage : options ? `${options.length} opciones` : ""}
            </p>
        </div>
    );
}
