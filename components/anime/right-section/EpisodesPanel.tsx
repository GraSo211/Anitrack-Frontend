"use client";
import React, { useState } from "react";
import Episodes from "@/components/anime-general/info/Episodes";
import Button from "@/components/general-components/Button";
import { episodeBlocks, initialBlockIndex } from "@/utils/episodeBlocks";
import { useAnimeStatus } from "./AnimeStatusContext";

export default function EpisodesPanel() {
    const { total, numEpisodes, watched, consecutive, toggleEpisode, toggleConsecutive } = useAnimeStatus();
    const [manualBlock, setManualBlock] = useState<number | null>(null);

    if (total <= 0) return null;

    const blocks = episodeBlocks(total);
    const current = Math.min(manualBlock ?? initialBlockIndex(total, numEpisodes), blocks.length - 1);
    const { start, end } = blocks[current];

    const handleToggle = (n: number) => {
        setManualBlock(current);
        toggleEpisode(n);
    };

    return (
        <section className="w-full">
            <div className="flex items-center justify-between gap-4 mb-3">
                <h2 className="text-heading-md text-text-primary">Episodios</h2>

                <button
                    type="button"
                    role="switch"
                    aria-checked={consecutive}
                    onClick={toggleConsecutive}
                    className="flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/50 rounded-md"
                >
                    <span className={`w-9 h-5 rounded-full relative border border-border-default transition-colors duration-fast ${consecutive ? "bg-accent-primary" : "bg-bg-tertiary"}`}>
                        <span className={`absolute top-0.5 left-0.5 w-3.5 h-3.5 rounded-full bg-surface-light transition-transform duration-fast ${consecutive ? "translate-x-4" : "translate-x-0"}`} />
                    </span>
                    <span className="text-caption text-text-secondary">Modo consecutivo</span>
                </button>
            </div>

            {blocks.length > 1 && (
                <div className="flex gap-1 overflow-x-auto pb-2 mb-2">
                    {blocks.map((b, i) => (
                        <Button
                            key={b.start}
                            size="sm"
                            variant={i === current ? "primary" : "ghost"}
                            aria-pressed={i === current}
                            onClick={() => setManualBlock(i)}
                        >
                            {`${b.start}–${b.end}`}
                        </Button>
                    ))}
                </div>
            )}

            <ul>
                {Array.from({ length: end - start + 1 }, (_, i) => start + i).map((n) => (
                    <Episodes
                        key={n}
                        episodeNumber={n}
                        watched={watched[n - 1] ?? false}
                        onToggle={() => handleToggle(n)}
                    />
                ))}
            </ul>
        </section>
    );
}
