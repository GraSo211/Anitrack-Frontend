"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { FiCalendar } from "react-icons/fi";
import Button from "@/components/general-components/Button";
import { useCurrentUser } from "@/components/general-components/useCurrentUser";

const LABEL = "Agregar a mi calendario";
const option =
    "flex h-10 w-full items-center justify-center rounded-md border border-border-default bg-bg-tertiary px-4 text-body-sm font-medium text-text-primary transition-colors duration-fast hover:bg-bg-quaternary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/50";

/** Subscribes the user's calendar app to the upcoming episodes of what they are watching. */
export default function CalendarSubscribe({ isAuthenticated = false }: { isAuthenticated?: boolean }) {
    const id = useId();
    const [opened, setOpened] = useState(false);

    if (!isAuthenticated) {
        return (
            <Link
                href="/iniciar-sesion"
                className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-md border border-border-default bg-bg-tertiary px-3 text-caption font-medium text-text-primary transition-colors duration-fast hover:bg-bg-quaternary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/50"
            >
                <FiCalendar className="h-3.5 w-3.5" aria-hidden="true" />
                {LABEL}
            </Link>
        );
    }

    return (
        <>
            <Button
                variant="secondary"
                size="sm"
                leftIcon={<FiCalendar className="h-3.5 w-3.5" aria-hidden="true" />}
                popoverTarget={id}
                onClick={() => setOpened(true)}
            >
                {LABEL}
            </Button>
            <div
                id={id}
                popover="auto"
                role="dialog"
                aria-labelledby={`${id}-title`}
                className="m-auto w-[min(24rem,calc(100vw-2rem))] rounded-lg border border-border-default bg-bg-secondary p-6 text-text-primary shadow-lg backdrop:bg-black/50"
            >
                {opened && (
                    <>
                        <h2 id={`${id}-title`} className="text-heading-sm">Tus episodios en el calendario</h2>
                        <p className="mt-2 text-body-sm text-text-secondary">
                            Vas a ver los próximos 7 días de lo que tenés en «Viendo». Si tu lista cambia, se actualiza solo.
                        </p>
                        <div className="mt-4"><CalendarLinks /></div>
                    </>
                )}
            </div>
        </>
    );
}

type FeedState = "checking" | "ready" | "private" | "error";

function CalendarLinks() {
    const { user, loading } = useCurrentUser(true);
    const [attempt, setAttempt] = useState(0);
    const [result, setResult] = useState<{ attempt: number; state: FeedState } | null>(null);
    const [copied, setCopied] = useState<string | null>(null);

    const name = user?.name;
    const url = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/calendar/${encodeURIComponent(name ?? "")}.ics`;
    const webcal = url.replace(/^https?:/, "webcal:");

    useEffect(() => {
        if (!name) return;
        let active = true;
        fetch(url)
            .then((response): FeedState => (response.ok ? "ready" : response.status === 403 ? "private" : "error"))
            .catch((): FeedState => "error")
            .then((state) => active && setResult({ attempt, state }));
        return () => {
            active = false;
        };
    }, [name, url, attempt]);

    const checked = result?.attempt === attempt ? result.state : "checking";
    const state = name || loading ? checked : "error";

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(url);
            setCopied("Enlace copiado");
        } catch {
            setCopied("No se pudo copiar");
        }
    };

    if (state === "checking") {
        return <p role="status" className="text-body-sm text-text-tertiary">Preparando tu calendario…</p>;
    }

    if (state !== "ready") {
        return (
            <div className="flex flex-col items-start gap-3">
                <p role="alert" className="text-body-sm text-text-secondary">
                    {state === "private"
                        ? "Tu lista de MyAnimeList es privada. Hacela pública en la configuración de MyAnimeList y volvé a intentar."
                        : "No pudimos preparar tu calendario. Intentá de nuevo en unos minutos."}
                </p>
                <Button variant="secondary" size="sm" onClick={() => setAttempt(attempt + 1)}>
                    Reintentar
                </Button>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-2">
            <a
                href={`https://calendar.google.com/calendar/render?cid=${encodeURIComponent(webcal)}`}
                target="_blank"
                rel="noopener noreferrer"
                className={option}
            >
                Google Calendar
            </a>
            <a href={webcal} className={option}>Apple u Outlook</a>
            <button type="button" onClick={copy} className={option}>Copiar enlace</button>
            <p role="status" className="text-caption text-text-secondary empty:hidden">{copied}</p>
            <p className="mt-2 text-caption text-text-tertiary">
                Google puede tardar un día o más en mostrar los cambios. Si usás Google Calendar en el celular, agregalo una vez desde una
                computadora.
            </p>
        </div>
    );
}
