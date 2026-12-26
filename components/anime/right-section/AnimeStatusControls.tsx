"use client";
import { useState } from "react";
import { useAnimeStatus } from "./AnimeStatusContext";
import { Status } from "@/types/anime/Anime";
import { FiStar } from "react-icons/fi";
import ListDetails from "./ListDetails";
import RemoveFromListButton from "./RemoveFromListButton";
import Button from "@/components/general-components/Button";
import { LIST_STATUS_LABELS as STATUS_LABELS } from "@/components/anime-general/animeList/listStatus";


const selectBase =
    "bg-bg-tertiary border border-border-default text-text-primary text-sm rounded-md px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/50 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed";

export default function AnimeStatusControls() {
    const { status, score, numEpisodes, loading, error, total, handleAdd, update } = useAnimeStatus();
    const [episodeDraft, setEpisodeDraft] = useState<string | null>(null);

    const commitEpisodes = () => {
        if (episodeDraft === null) return;
        const parsed = parseInt(episodeDraft, 10);
        let clamped = Number.isNaN(parsed) ? 0 : parsed;
        clamped = Math.max(clamped, 0);
        if (total > 0) clamped = Math.min(clamped, total);

        setEpisodeDraft(null);
        if (status && clamped !== numEpisodes) update({ numEpisodes: clamped });
    };

    const alert = error && <p role="alert" className="text-body-sm text-status-error">{error}</p>;

    if (!status) {
        return (
            <div className="flex flex-wrap items-center gap-3 bg-bg-secondary border border-border-default rounded-xl px-4 py-3 w-fit">
                <Button variant="primary" size="sm" onClick={handleAdd} disabled={loading}>
                    Agregar a la lista
                </Button>
                {alert}
            </div>
        );
    }

    return (
        <div className="flex w-fit max-w-full flex-col gap-3 bg-bg-secondary border border-border-default rounded-xl px-4 py-3">
            <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-bg-tertiary border border-border-default px-3 py-1.5 rounded-lg">
                <span className="text-sm text-text-secondary">Estado</span>
                <select
                    value={status}
                    onChange={(e) => {
                        update({ status: e.target.value as Status });
                    }}
                    aria-label="Estado del anime"
                    disabled={loading}
                    className={selectBase}
                >
                    {(Object.keys(STATUS_LABELS) as Status[]).map((s) => (
                        <option key={s} value={s}>
                            {STATUS_LABELS[s]}
                        </option>
                    ))}
                </select>
            </div>

            <div className="flex items-center gap-2 bg-bg-tertiary border border-border-default px-3 py-1.5 rounded-lg">
                <FiStar className="w-4 h-4 text-text-tertiary" aria-hidden="true" />
                <select
                    value={score}
                    onChange={(e) => {
                        update({ score: Number(e.target.value) });
                    }}
                    aria-label="Puntuación"
                    disabled={loading}
                    className={selectBase}
                >
                    <option value={0}></option>
                    {[...Array(10)].map((_, i) => (
                        <option key={i + 1} value={i + 1}>
                            {i + 1}
                        </option>
                    ))}
                </select>
            </div>

            <div className="flex items-center gap-2 bg-bg-tertiary border border-border-default px-3 py-1.5 rounded-lg">
                <span className="text-sm text-text-secondary">Episodios vistos</span>
                <input
                    type="number"
                    value={episodeDraft ?? numEpisodes}
                    onChange={(e) => setEpisodeDraft(e.target.value)}
                    onBlur={commitEpisodes}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") commitEpisodes();
                    }}
                    min={0}
                    max={total > 0 ? total : undefined}
                    step={1}
                    inputMode="numeric"
                    aria-label="Episodios vistos"
                    disabled={loading}
                    className={`${selectBase} w-20`}
                />
            </div>
            <RemoveFromListButton />
            </div>
            {alert}
            <ListDetails />
        </div>
    );
}
