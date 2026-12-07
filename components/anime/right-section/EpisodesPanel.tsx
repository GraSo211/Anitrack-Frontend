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
        <section className="mt-6 w-full">
            <div className="flex items-center justify-between gap-4 mb-2">
                <h2 className="text-2xl font-bold text-text-primary">Episodios</h2>

                <button
                    type="button"
                    role="switch"
                    aria-checked={consecutive}
                    onClick={toggleConsecutive}
                    className="flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/50 rounded-full"
                >
                    <span className={`w-10 h-5 rounded-full relative transition ${consecutive ? "bg-accent-primary" : "bg-bg-tertiary"}`}>
                        <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-text-primary transition ${consecutive ? "left-5" : "left-0.5"}`} />
                    </span>
                    <span className="text-xs text-text-secondary">Modo consecutivo</span>
                </button>
            </div>

            {blocks.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-2 mb-2">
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
