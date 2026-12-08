"use client";

import { useState } from "react";

interface Props {
    description: string;
    /** Original en inglés; solo se pasa cuando `description` es una traducción automática. */
    original?: string;
}

const ENTITIES: Record<string, string> = {
    "&amp;": "&",
    "&lt;": "<",
    "&gt;": ">",
    "&quot;": '"',
    "&#39;": "'",
    "&nbsp;": " ",
};

const toPlainText = (html: string) =>
    html
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<[^>]*>/g, "")
        .replace(/&(?:amp|lt|gt|quot|#39|nbsp);/g, (entity) => ENTITIES[entity] ?? entity);

export default function DescriptionSection({ description, original }: Props) {
    const [showOriginal, setShowOriginal] = useState(false);
    const text = showOriginal && original ? original : description;

    return (
        <section className="bg-bg-secondary border border-border-default rounded-xl p-4 my-2">
            <div className="text-text-primary leading-relaxed whitespace-pre-line" lang={showOriginal ? "en" : undefined}>
                {toPlainText(text)}
            </div>
            {original && (
                <div className="mt-3 flex flex-wrap items-center gap-x-2 text-xs text-text-secondary">
                    <span>{showOriginal ? "Original en inglés" : "Traducción automática"}</span>
                    <span aria-hidden="true">·</span>
                    <button
                        type="button"
                        onClick={() => setShowOriginal((v) => !v)}
                        className="underline underline-offset-2 hover:text-text-primary cursor-pointer"
                    >
                        {showOriginal ? "Ver traducción" : "Ver original"}
                    </button>
                </div>
            )}
        </section>
    );
}
