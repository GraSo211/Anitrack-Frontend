"use client";

import { useState } from "react";
import type { AnimeTag } from "@/types/anime/AnimeExtras";
import Button from "@/components/general-components/Button";

interface Props {
    tags?: AnimeTag[] | null;
}

export default function TagList({ tags }: Props) {
    const [showSpoilers, setShowSpoilers] = useState(false);
    if (!tags || tags.length === 0) return null;

    const hasSpoilers = tags.some((t) => t.spoiler);
    const visible = tags
        .filter((t) => showSpoilers || !t.spoiler)
        .sort((a, b) => b.rank - a.rank);

    return (
        <section>
            <h2 className="text-xl font-bold text-text-primary mb-4">Tags</h2>
            <ul className="flex flex-wrap gap-2">
                {visible.map((t) => (
                    <li
                        key={t.name}
                        className="rounded-full border border-border-default bg-bg-tertiary px-3 py-1 text-sm text-text-secondary"
                    >
                        {`${t.name} ${t.rank}%`}
                    </li>
                ))}
            </ul>
            {hasSpoilers && !showSpoilers && (
                <Button variant="secondary" size="sm" className="mt-3 text-sm" onClick={() => setShowSpoilers(true)}>
                    Mostrar spoilers
                </Button>
            )}
        </section>
    );
}
