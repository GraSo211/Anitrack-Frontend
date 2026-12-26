"use client";

import { useEffect, useState } from "react";
import { getAdminChallenges } from "@/actions/admin/games/getAdminChallenges";
import { replaceRound } from "@/actions/admin/games/replaceRound";
import Button from "@/components/general-components/Button";
import GameImage from "@/components/games/GameImage";
import type { AdminChallenge, AdminRound } from "@/types/admin/AdminGame";
import { DIFFICULTY_LABELS, GAMES } from "@/utils/games/games";

const answer = ({ solution }: AdminRound) =>
    (solution.anime && [solution.anime.title, solution.song].filter(Boolean).join(" · ")) ?? solution.characters?.map((c) => `${c.name} (${c.anime.title})`).join(", ") ?? "";

/** Retos de hoy y de mañana con sus respuestas. Los de mañana todavía se pueden cambiar. */
export default function ChallengePreview() {
    const [day, setDay] = useState<"hoy" | "manana">("manana");
    const [challenges, setChallenges] = useState<AdminChallenge[] | null | undefined>(undefined);
    const [reload, setReload] = useState(0);
    const [replacing, setReplacing] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let active = true;
        getAdminChallenges(day).then((data) => active && setChallenges(data));
        return () => {
            active = false;
        };
    }, [day, reload]);

    const replace = async (id: string) => {
        setReplacing(id);
        setError(null);
        const result = await replaceRound(id);
        setReplacing(null);
        if (result.ok) setReload((n) => n + 1);
        else setError(result.error ?? "No se pudo cambiar la ronda");
    };

    return (
        <section aria-label="Retos armados">
            <div className="flex flex-wrap items-center gap-3">
                <h3 className="font-semibold text-text-primary">Retos armados</h3>
                {(["manana", "hoy"] as const).map((value) => (
                    <Button
                        key={value}
                        size="sm"
                        variant={value === day ? "secondary" : "ghost"}
                        aria-pressed={value === day}
                        onClick={() => {
                            if (value === day) return;
                            setChallenges(undefined);
                            setDay(value);
                        }}
                    >
                        {value === "hoy" ? "Hoy" : "Mañana"}
                    </Button>
                ))}
            </div>
            <p role="alert" className="mt-3 text-sm text-status-error empty:hidden">{error}</p>
            {challenges === undefined ? (
                <p className="mt-4 text-sm text-text-tertiary">Cargando…</p>
            ) : challenges === null ? (
                <p className="mt-4 text-sm text-text-secondary">No pudimos cargar los retos</p>
            ) : challenges.length === 0 ? (
                <p className="mt-4 text-sm text-text-secondary">
                    {day === "manana" ? "Los retos de mañana se arman hoy a las 18:00 (hora argentina)." : "Todavía no hay retos armados."}
                </p>
            ) : (
                challenges.map((challenge) => (
                    <div key={challenge.game} className="mt-5">
                        <h4 className="text-sm font-medium text-text-secondary">{GAMES[challenge.game].name}</h4>
                        <ol className="mt-2 divide-y divide-border-subtle rounded-lg border border-border-default">
                            {challenge.rounds.map((round) => (
                                <li key={round.id} aria-label={`Ronda ${round.position + 1}`} className="flex flex-wrap items-center gap-4 px-4 py-3">
                                    <div className="min-w-48 flex-1">
                                        <p className="text-sm text-text-primary">{answer(round)}</p>
                                        <p className="mt-0.5 text-xs text-text-secondary">
                                            {[round.difficulty && DIFFICULTY_LABELS[round.difficulty], round.automatic && "Automática", round.voided && "Anulada"]
                                                .filter(Boolean).join(" · ")}
                                        </p>
                                    </div>
                                    <div className="flex gap-2">
                                        {(round.view.frames ?? round.view.portraits ?? []).map((image) => (
                                            <GameImage key={image} token={image} alt="" className="h-14 w-auto rounded bg-bg-tertiary" />
                                        ))}
                                    </div>
                                    {round.replaceable && (
                                        <Button size="sm" variant="secondary" disabled={replacing !== null} isLoading={replacing === round.id} onClick={() => replace(round.id)}>
                                            Cambiar
                                        </Button>
                                    )}
                                </li>
                            ))}
                        </ol>
                    </div>
                ))
            )}
        </section>
    );
}
