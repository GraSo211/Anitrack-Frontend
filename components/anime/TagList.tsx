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
            <h2 className="text-heading-md text-text-primary mb-3">Tags</h2>
            <ul className="flex flex-wrap gap-1.5">
                {visible.map((t) => (
                    <li
                        key={t.name}
                        className="rounded-md bg-bg-tertiary px-2 py-1 text-caption text-text-secondary tabular-nums"
                    >
                        {`${t.name} ${t.rank}%`}
                    </li>
                ))}
            </ul>
            {hasSpoilers && !showSpoilers && (
                <Button variant="ghost" size="md" className="mt-3 -ml-4" onClick={() => setShowSpoilers(true)}>
                    Mostrar spoilers
                </Button>
            )}
        </section>
    );
}
