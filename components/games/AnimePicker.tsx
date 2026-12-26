"use client";

import { useState } from "react";
import SuggestInput from "@/components/games/SuggestInput";
import type { AnimeOption } from "@/types/games/Game";

interface AnimePickerProps {
    label: string;
    value: AnimeOption | null;
    onChange: (anime: AnimeOption | null) => void;
    disabled?: boolean;
    hideLabel?: boolean;
    placeholder?: string;
}

/** Buscador con autocompletado sobre el catálogo de juegos: solo vale lo que se elige de la lista. */
export default function AnimePicker({ label, value, onChange, disabled, hideLabel, placeholder = "Escribí un anime…" }: AnimePickerProps) {
    const [text, setText] = useState("");

    return (
        <SuggestInput<AnimeOption>
            label={label}
            // al vaciarse la elección desde afuera (ronda nueva) manda lo escrito
            text={value?.title ?? text}
            onTextChange={(next) => {
                setText(next);
                if (value) onChange(null);
            }}
            onChoose={(anime) => {
                setText(anime.title);
                onChange(anime);
            }}
            source="/api/games/catalog"
            optionKey={(anime) => anime.id}
            renderOption={(anime) => (
                <>
                    <span className="block text-body-sm text-text-primary">
                        {anime.title}
                        {anime.year && <span className="text-text-tertiary"> ({anime.year})</span>}
                    </span>
                    {anime.english && anime.english !== anime.title && (
                        <span className="block text-caption text-text-tertiary">{anime.english}</span>
                    )}
                </>
            )}
            emptyMessage="No encontramos ese anime"
            // sin un anime elegido, Enter enviaría el formulario con la respuesta vacía
            blockEnter={!value}
            highlighted={value !== null}
            disabled={disabled}
            hideLabel={hideLabel}
            placeholder={placeholder}
        />
    );
}
