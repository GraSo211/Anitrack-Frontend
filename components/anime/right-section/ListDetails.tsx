"use client";
import { useState } from "react";
import Button from "@/components/general-components/Button";
import ListDates from "./ListDates";
import { useAnimeStatus } from "./AnimeStatusContext";

const field =
    "bg-bg-tertiary border border-border-default text-text-primary text-sm rounded-md px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/50 disabled:opacity-60";

export default function ListDetails() {
    const { status, rewatching, timesRewatched, comments, loading, total, update } = useAnimeStatus();
    const [timesDraft, setTimesDraft] = useState<string | null>(null);
    const [notesDraft, setNotesDraft] = useState<string | null>(null);

    const toggleRewatch = () => {
        if (!rewatching) return update({ status: "completed", rewatching: true, numEpisodes: 0 });
        return update({ rewatching: false, ...(total > 0 && { numEpisodes: total }) });
    };

    const commitTimes = async () => {
        if (timesDraft === null) return;
        const times = Math.max(0, parseInt(timesDraft, 10) || 0);
        if (times !== timesRewatched) await update({ timesRewatched: times });
        setTimesDraft(null);
    };

    const saveNotes = async () => {
        if (notesDraft === null) return;
        if (await update({ comments: notesDraft })) setNotesDraft(null);
    };

    return (
        <details className="text-body-sm text-text-secondary">
            <summary className="cursor-pointer rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/50">
                Notas, fechas y rewatch
            </summary>
            <div className="mt-3 flex flex-col gap-4">
                {(status === "completed" || rewatching) && (
                    <div className="flex flex-wrap items-center gap-4">
                        <button
                            type="button"
                            role="switch"
                            aria-checked={rewatching}
                            disabled={loading}
                            onClick={toggleRewatch}
                            className="flex items-center gap-2 cursor-pointer rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/50 disabled:opacity-60"
                        >
                            <span className={`w-9 h-5 rounded-full relative border border-border-default transition-colors duration-fast ${rewatching ? "bg-accent-primary" : "bg-bg-tertiary"}`}>
                                <span className={`absolute top-0.5 left-0.5 w-3.5 h-3.5 rounded-full bg-surface-light transition-transform duration-fast ${rewatching ? "translate-x-4" : "translate-x-0"}`} />
                            </span>
                            Viéndolo de nuevo
                        </button>
                        <label className="flex items-center gap-2">
                            Veces que lo volviste a ver
                            <input
                                type="number"
                                min={0}
                                inputMode="numeric"
                                value={timesDraft ?? timesRewatched}
                                disabled={loading}
                                onChange={(e) => setTimesDraft(e.target.value)}
                                onBlur={commitTimes}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") commitTimes();
                                }}
                                className={`${field} w-16`}
                            />
                        </label>
                    </div>
                )}
                <ListDates fieldClassName={field} />
                <div className="flex flex-col items-start gap-2">
                    <label htmlFor="list-notes">Notas</label>
                    <textarea
                        id="list-notes"
                        rows={3}
                        value={notesDraft ?? comments}
                        disabled={loading}
                        onChange={(e) => setNotesDraft(e.target.value)}
                        className={`${field} w-full`}
                    />
                    <Button variant="secondary" size="sm" disabled={loading || notesDraft === null || notesDraft === comments} onClick={saveNotes}>
                        Guardar notas
                    </Button>
                </div>
            </div>
        </details>
    );
}
