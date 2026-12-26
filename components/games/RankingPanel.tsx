"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { clsx } from "clsx";
import type { GameSlug, Ranking, RankingEntry, RankingPeriod } from "@/types/games/Game";
import { GAMES, formatPoints } from "@/utils/games/games";

const PERIODS: { value: RankingPeriod; label: string }[] = [
    { value: "hoy", label: "Hoy" },
    { value: "mes", label: "Mes" },
    { value: "total", label: "Total" },
];
const SLUGS = Object.keys(GAMES) as GameSlug[];

interface ChoiceProps<T extends string> {
    label: string;
    options: { value: T; label: string }[];
    value: T;
    onChange: (value: T) => void;
}

function Choice<T extends string>({ label, options, value, onChange }: ChoiceProps<T>) {
    return (
        <div role="group" aria-label={label} className="flex flex-wrap gap-1">
            {options.map((option) => (
                <button
                    key={option.value}
                    type="button"
                    aria-pressed={option.value === value}
                    onClick={() => onChange(option.value)}
                    className={clsx(
                        "h-9 rounded-md px-3 text-body-sm font-medium transition-colors duration-fast",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/50",
                        option.value === value ? "bg-bg-quaternary text-text-primary" : "text-text-secondary hover:text-text-primary"
                    )}
                >
                    {option.label}
                </button>
            ))}
        </div>
    );
}

function Row({ entry, mine }: { entry: RankingEntry; mine: boolean }) {
    return (
        <li className={clsx("flex items-center gap-3 px-4 py-2.5", mine && "bg-accent-primary-subtle")}>
            <span className="w-8 shrink-0 text-right font-mono text-body-sm tabular-nums text-text-tertiary">{entry.position}</span>
            <span className="relative size-8 shrink-0 overflow-hidden rounded-full bg-bg-quaternary">
                {entry.picture && <Image src={entry.picture} alt="" fill sizes="32px" className="object-cover" />}
            </span>
            <span className="min-w-0 flex-1 truncate text-body-sm text-text-primary">
                {entry.username}
                {mine && <span className="text-text-secondary"> (vos)</span>}
            </span>
            <span className="font-mono text-body-sm tabular-nums text-text-primary">{formatPoints(entry.score)}</span>
        </li>
    );
}

export default function RankingPanel({ initialGame = "escena" }: { initialGame?: GameSlug }) {
    const [game, setGame] = useState<GameSlug>(initialGame);
    const [period, setPeriod] = useState<RankingPeriod>("hoy");
    const [loaded, setLoaded] = useState<{ key: string; ranking: Ranking | null } | null>(null);
    const key = `${game}/${period}`;

    useEffect(() => {
        const request = new AbortController();
        fetch(`/api/games/${game}/ranking?period=${period}`, { signal: request.signal })
            .then((response) => (response.ok ? response.json() : null))
            .catch(() => null)
            .then((ranking: Ranking | null) => {
                if (!request.signal.aborted) setLoaded({ key: `${game}/${period}`, ranking });
            });
        return () => request.abort();
    }, [game, period]);

    const current = loaded?.key === key ? loaded : null;
    const ranking = current?.ranking;
    const me = ranking?.me ?? null;
    const isMe = (entry: RankingEntry) => me?.username === entry.username;

    return (
        <section aria-label="Ranking">
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                <h2 className="text-heading-lg text-text-primary">Ranking</h2>
                <Choice label="Período" options={PERIODS} value={period} onChange={setPeriod} />
            </div>
            <div className="mt-3">
                <Choice label="Juego" options={SLUGS.map((slug) => ({ value: slug, label: GAMES[slug].name }))} value={game} onChange={setGame} />
            </div>
            <div aria-live="polite" className="mt-4 min-h-40 overflow-hidden rounded-lg border border-border-default bg-bg-secondary">
                {!current ? (
                    <p className="px-4 py-12 text-center text-body-sm text-text-tertiary">Cargando ranking…</p>
                ) : !ranking ? (
                    <p className="px-4 py-12 text-center text-body-sm text-text-secondary">No pudimos cargar el ranking</p>
                ) : ranking.entries.length === 0 ? (
                    <p className="px-4 py-12 text-center text-body-sm text-text-secondary">Todavía no hay puntajes</p>
                ) : (
                    <ol className="divide-y divide-border-subtle">
                        {ranking.entries.map((entry) => (
                            <Row key={entry.username} entry={entry} mine={isMe(entry)} />
                        ))}
                        {me && !ranking.entries.some(isMe) && <Row entry={me} mine />}
                    </ol>
                )}
            </div>
        </section>
    );
}
