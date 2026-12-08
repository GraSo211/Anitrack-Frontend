"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { refreshAnimeTranslation } from "@/actions/anime/refreshAnimeTranslation";

interface Props {
    description: string;
    /** Original en inglés; solo se pasa cuando `description` es una traducción automática. */
    original?: string;
    /** Se pasa cuando la traducción todavía no estaba lista al renderizar la página. */
    translationPending?: { anilistId: number; malId: number | null };
}

/** El backend sigue traduciendo en segundo plano: se vuelve a consultar al rato. */
const RETRY_DELAYS_MS = [3_000, 10_000, 30_000];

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
        .replace(/&(?:amp|lt|gt|quot|#39|nbsp);/g, (entity) => ENTITIES[entity] ?? entity)
        .replace(/[ \t]+\n/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();

export default function DescriptionSection({ description, original, translationPending }: Props) {
    const [showOriginal, setShowOriginal] = useState(false);
    const router = useRouter();
    const anilistId = translationPending?.anilistId;
    const malId = translationPending?.malId ?? null;

    useEffect(() => {
        if (anilistId == null) {
            return;
        }
        let cancelled = false;
        let timer: ReturnType<typeof setTimeout> | undefined;

        const attempt = (index: number) => {
            timer = setTimeout(async () => {
                const ready = await refreshAnimeTranslation(anilistId, malId).catch(() => false);
                if (cancelled) {
                    return;
                }
                if (ready) {
                    router.refresh();
                } else if (index + 1 < RETRY_DELAYS_MS.length) {
                    attempt(index + 1);
                }
            }, RETRY_DELAYS_MS[index]);
        };
        attempt(0);

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [anilistId, malId, router]);
    const text = showOriginal && original ? original : description;

    return (
        <section className="max-w-[72ch]">
            <div className="text-body-md leading-7 text-text-secondary whitespace-pre-line text-pretty" lang={showOriginal ? "en" : undefined}>
                {toPlainText(text)}
            </div>
            {original && (
                <div className="mt-3 flex flex-wrap items-center gap-x-2 text-caption text-text-tertiary">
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
