"use client";
import { FocusEvent, useState } from "react";
import type { ListStatusUpdate } from "@/types/anime/Anime";
import { useAnimeStatus } from "./AnimeStatusContext";

type DateKey = "startDate" | "finishDate";

const FIELDS: { key: DateKey; label: string }[] = [
    { key: "startDate", label: "Fecha de inicio" },
    { key: "finishDate", label: "Fecha de fin" },
];

const isFull = (date: string) => /^\d{4}-\d{2}-\d{2}$/.test(date);
const today = () => new Date().toLocaleDateString("en-CA");

export default function ListDates({ fieldClassName }: { fieldClassName: string }) {
    const { startDate, finishDate, update } = useAnimeStatus();
    const saved = { startDate, finishDate };
    const [drafts, setDrafts] = useState<Partial<Record<DateKey, string>>>({});
    const [error, setError] = useState<string | null>(null);

    const discard = (keys: string[]) =>
        setDrafts((current) => Object.fromEntries(Object.entries(current).filter(([key]) => !keys.includes(key))));

    const commit = async (key: DateKey, event: FocusEvent<HTMLInputElement>) => {
        if (event.target.validity.badInput) return discard([key]);
        const next = { ...saved, ...drafts };
        const changes: ListStatusUpdate = Object.fromEntries(
            Object.entries(drafts).filter(([name, value]) => value !== saved[name as DateKey]),
        );
        const keys = Object.keys(changes) as DateKey[];

        if (keys.some((name) => next[name] > today())) return setError("La fecha no puede ser futura");
        if (isFull(next.startDate) && isFull(next.finishDate) && next.finishDate < next.startDate) {
            return setError("La fecha de fin no puede ser anterior a la de inicio");
        }
        setError(null);
        if (keys.length === 0) return discard(Object.keys(drafts));
        if (await update(changes)) discard(keys);
    };

    return (
        <div className="flex flex-col gap-2">
            <div className="flex flex-wrap gap-4">
                {FIELDS.map(({ key, label }) => (
                    <div key={key} className="flex flex-col gap-1">
                        <label htmlFor={`list-${key}`}>{label}</label>
                        <input
                            id={`list-${key}`}
                            type="date"
                            max={today()}
                            value={drafts[key] ?? (isFull(saved[key]) ? saved[key] : "")}
                            onChange={(e) => setDrafts({ ...drafts, [key]: e.target.value })}
                            onBlur={(e) => commit(key, e)}
                            className={fieldClassName}
                        />
                        {saved[key] && !isFull(saved[key]) && (
                            <span className="text-caption text-text-tertiary">Guardada como {saved[key]}</span>
                        )}
                    </div>
                ))}
            </div>
            {error && <p role="alert" className="text-status-error">{error}</p>}
        </div>
    );
}
