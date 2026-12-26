import { cookies } from "next/headers";
import type { Metadata } from "next";
import { getReleasingAnimes } from "@/actions/animes/getReleasingAnimes";
import { getAnimeList } from "@/actions/anime-list/getAnimeList";
import AiringAnimeDay from "@/components/airingAnime/AiringAnimeDay";
import CalendarSubscribe from "@/components/calendar/CalendarSubscribe";
import { AnimeList, AnimeReleasing } from "@/types/anime/Anime";
import { connection } from "next/server";
import React, { Suspense } from "react";
import Link from "next/link";
import { FiAlertTriangle, FiInbox } from "react-icons/fi";
import EmptyState from "@/components/general-components/EmptyState";
import AnimatedNumber from "@/components/general-components/AnimatedNumber";
import {
    airingDayKeyFromTimestamp,
    todayKey,
} from "@/utils/airingDays";
import { pageMetadata } from "@/utils/pageMetadata";

export const metadata: Metadata = pageMetadata({
    path: "/en-emision",
    title: "Animes en emisión",
    description: "Mirá el calendario semanal de anime y enterate de qué episodio sale cada día, a tu hora local, para no perderte ninguno.",
});

export default async function page() {
    await connection();
    const cookieStore = await cookies();
    const token = cookieStore.get("access_token")?.value;

    const animes: AnimeReleasing[] | null = await getReleasingAnimes();
    const userAnimeList: AnimeList | null = token
        ? await getAnimeList(token, "watching")
        : null;

    const weekCount = Array.isArray(animes) ? animes.length : 0;
    const todayCount = Array.isArray(animes)
        ? animes.filter(
              (a) =>
                  a.nextAiringEpisode &&
                  airingDayKeyFromTimestamp(a.nextAiringEpisode.airingAt) ===
                      todayKey(),
          ).length
        : 0;

    return (
        <div className="w-full">
            <div className="container py-12">
                <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-display-md text-text-primary">
                            En emisión esta semana
                        </h1>
                        <p className="mt-1 text-body-md text-text-secondary">
                            Qué episodio sale cada día, a tu hora local
                        </p>
                        <div className="mt-4">
                            <CalendarSubscribe isAuthenticated={Boolean(token)} />
                        </div>
                    </div>

                    <dl className="flex flex-wrap gap-x-6 gap-y-2 text-body-sm">
                        <div className="flex items-baseline gap-2">
                            <dd className="font-mono text-body-md text-text-primary tabular-nums">
                                <AnimatedNumber value={weekCount} />
                            </dd>
                            <dt className="text-text-tertiary">episodios</dt>
                        </div>
                        <div className="flex items-baseline gap-2">
                            <dd className="font-mono text-body-md text-accent-ink tabular-nums">
                                <AnimatedNumber value={todayCount} />
                            </dd>
                            <dt className="text-text-tertiary">hoy</dt>
                        </div>
                        {userAnimeList ? (
                            <div className="flex items-baseline gap-2">
                                <dd className="font-mono text-body-md text-text-primary tabular-nums">
                                    <AnimatedNumber value={userAnimeList.animeList.length} />
                                </dd>
                                <dt className="text-text-tertiary">en tu lista</dt>
                            </div>
                        ) : null}
                    </dl>
                </header>

                {animes === null ? (
                    <EmptyState
                        icon={<FiAlertTriangle className="w-8 h-8" />}
                        title="No se pudieron cargar los animes en emisión"
                        description="Ocurrió un problema al obtener los estrenos. Intentá nuevamente más tarde."
                        className="py-20"
                        action={
                            <Link
                                href="/animes"
                                className="inline-flex h-10 items-center justify-center px-4 text-body-sm font-medium rounded-lg bg-accent-primary text-text-light hover:bg-accent-primary-hover transition-colors duration-fast"
                            >
                                Explorar catálogo
                            </Link>
                        }
                    />
                ) : animes.length === 0 ? (
                    <EmptyState
                        icon={<FiInbox className="w-8 h-8" />}
                        title="No hay animes en emisión"
                        description="No encontramos estrenos programados por el momento. Volvé a consultar más tarde."
                        className="py-20"
                        action={
                            <Link
                                href="/animes"
                                className="inline-flex h-10 items-center justify-center px-4 text-body-sm font-medium rounded-lg bg-accent-primary text-text-light hover:bg-accent-primary-hover transition-colors duration-fast"
                            >
                                Explorar catálogo
                            </Link>
                        }
                    />
                ) : (
                    <Suspense
                        fallback={
                            <div className="py-20 text-center text-text-tertiary">
                                Cargando calendario…
                            </div>
                        }
                    >
                        <AiringAnimeDay
                            animes={animes}
                            userAnimeList={userAnimeList}
                            isAuthenticated={Boolean(token)}
                        />
                    </Suspense>
                )}
            </div>
        </div>
    );
}
