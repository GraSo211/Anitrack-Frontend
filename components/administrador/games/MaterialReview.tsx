"use client";

import { useCallback, useEffect, useState } from "react";
import { FiCheck, FiX } from "react-icons/fi";
import { getMaterials } from "@/actions/admin/games/getMaterials";
import { setMaterialStatus } from "@/actions/admin/games/setMaterialStatus";
import Button from "@/components/general-components/Button";
import ClipPlayer from "@/components/games/openings/ClipPlayer";
import GameImage from "@/components/games/GameImage";
import type { GameMaterial, MaterialStatus } from "@/types/admin/AdminGame";
import type { GameSlug } from "@/types/games/Game";
import { DIFFICULTY_LABELS } from "@/utils/games/games";

const STATUSES: Record<MaterialStatus, { tab: string; empty: string }> = {
    PENDING: { tab: "Pendientes", empty: "No hay material pendiente" },
    APPROVED: { tab: "Aprobados", empty: "No hay material aprobado" },
    DISCARDED: { tab: "Descartados", empty: "No hay material descartado" },
};

const isTyping = (target: EventTarget | null) =>
    target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

/** Revisión de a una tarjeta: lo decidido sale de la cola enseguida y vuelve si no se pudo guardar. */
export default function MaterialReview({ game }: { game: GameSlug }) {
    const [status, setStatus] = useState<MaterialStatus>("PENDING");
    const [queue, setQueue] = useState<GameMaterial[] | null>(null);
    const [total, setTotal] = useState(0);
    const [failed, setFailed] = useState(false);
    const [reload, setReload] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const current = queue?.[0];

    useEffect(() => {
        let active = true;
        getMaterials(game, status).then((page) => {
            if (!active) return;
            setFailed(!page);
            setQueue(page?.items ?? []);
            setTotal(page?.total ?? 0);
        });
        return () => {
            active = false;
        };
    }, [game, status, reload]);

    const review = useCallback(
        async (decision: MaterialStatus) => {
            if (!current) return;
            const last = queue?.length === 1;
            setError(null);
            setQueue((items) => items?.filter((item) => item.id !== current.id) ?? null);
            setTotal((n) => n - 1);
            const result = await setMaterialStatus(current.id, decision);
            if (result.ok) {
                if (last && total > 1) setReload((n) => n + 1);
                return;
            }
            setError(`No se pudo guardar "${current.anime.title}". ${result.error ?? "Probá de nuevo."}`);
            // con un motivo del servidor repetir no sirve: va al final para poder seguir con el resto
            setQueue((items) => (result.error ? [...(items ?? []), current] : [current, ...(items ?? [])]));
            setTotal((n) => n + 1);
        },
        [current, queue, total]
    );

    useEffect(() => {
        const handleKey = (event: KeyboardEvent) => {
            if (event.ctrlKey || event.metaKey || event.altKey || event.repeat || isTyping(event.target)) return;
            const key = event.key.toLowerCase();
            if (key === "a" && status !== "APPROVED") review("APPROVED");
            if (key === "d" && status !== "DISCARDED") review("DISCARDED");
        };
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, [review, status]);

    return (
        <div>
            <div role="group" aria-label="Estado" className="flex flex-wrap gap-1">
                {(Object.keys(STATUSES) as MaterialStatus[]).map((value) => (
                    <Button
                        key={value}
                        size="sm"
                        variant={value === status ? "secondary" : "ghost"}
                        aria-pressed={value === status}
                        onClick={() => {
                            if (value === status) return;
                            setQueue(null);
                            setStatus(value);
                        }}
                    >
                        {STATUSES[value].tab}
                    </Button>
                ))}
            </div>
            <p role="alert" className="mt-3 text-sm text-status-error empty:hidden">{error}</p>
            {queue === null ? (
                <p className="mt-6 text-sm text-text-tertiary">Cargando…</p>
            ) : failed ? (
                <div className="mt-6 space-y-3">
                    <p className="text-sm text-text-secondary">No pudimos cargar el material</p>
                    <Button size="sm" variant="secondary" onClick={() => setReload((n) => n + 1)}>Reintentar</Button>
                </div>
            ) : !current ? (
                <p className="mt-6 text-sm text-text-secondary">{STATUSES[status].empty}</p>
            ) : (
                <article className="mt-4 rounded-lg border border-border-default bg-bg-secondary p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <h4 className="font-semibold text-text-primary">{current.anime.title}</h4>
                            <p className="text-sm text-text-secondary">
                                {current.preview.label && `${current.preview.label} · `}
                                {DIFFICULTY_LABELS[current.difficulty]}
                                {current.anime.year && ` · ${current.anime.year}`}
                            </p>
                        </div>
                        <span className="text-sm tabular-nums text-text-tertiary">Quedan {total}</span>
                    </div>
                    {current.preview.images.length > 0 && (
                        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {current.preview.images.map((image, index) => (
                                <GameImage key={image} token={image} alt={`Imagen ${index + 1}`} className="max-h-80 w-full rounded-md bg-bg-tertiary !object-contain" />
                            ))}
                        </div>
                    )}
                    {current.preview.audio && (
                        <div className="mt-4"><ClipPlayer key={current.preview.audio} token={current.preview.audio} seconds={30} /></div>
                    )}
                    <div className="mt-4 flex flex-wrap gap-3">
                        {status !== "APPROVED" && (
                            <Button variant="success" onClick={() => review("APPROVED")} leftIcon={<FiCheck aria-hidden="true" />}>Aprobar (A)</Button>
                        )}
                        {status !== "DISCARDED" && (
                            <Button variant="danger" onClick={() => review("DISCARDED")} leftIcon={<FiX aria-hidden="true" />}>Descartar (D)</Button>
                        )}
                    </div>
                </article>
            )}
        </div>
    );
}
