"use client";

import React, { useCallback, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { FiArrowRight, FiCalendar } from "react-icons/fi";
import AiringSwitch from "./AiringSwitch";
import AnimeLi from "./AnimeLi";
import { AnimeList, AnimeReleasing } from "@/types/anime/Anime";
import {
    CalendarFilterMode,
    filterAnimesByUserList,
} from "@/components/airingAnime/filterAnimesByUserList";
import { buildWatchingMap } from "@/utils/animeWatchingMap";
import { useSession } from "@/components/general-components/useSession";
import { useMyAnimeList } from "@/components/general-components/useMyAnimeList";
import {
    daysStartingToday,
    DayKey,
    getDateNumberForDay,
    keyToDay,
    todayKey,
} from "@/utils/airingDays";

export default function AnimeWeek({
    animes,
    userAnimeList: userAnimeListProp,
    isAuthenticated: isAuthenticatedProp,
}: {
    animes: AnimeReleasing[] | undefined;
    /** Omitted, the user's watching list is loaded on the client. */
    userAnimeList?: AnimeList | null;
    /** Omitted, the session is looked up on the client. */
    isAuthenticated?: boolean;
}) {
    const session = useSession(isAuthenticatedProp === undefined);
    const isAuthenticated = isAuthenticatedProp ?? session === "authenticated";
    const loadedList = useMyAnimeList("watching", userAnimeListProp === undefined);
    const userAnimeList = userAnimeListProp === undefined ? loadedList : userAnimeListProp;
    const [mode, setMode] = useState<CalendarFilterMode>("all");
    const [selectedDay, setSelectedDay] = useState<DayKey>(todayKey());

    const animesChecked: AnimeReleasing[] = Array.isArray(animes) ? animes : [];
    const hasError = animes !== undefined && !Array.isArray(animes);

    const animesAfterFilter = filterAnimesByUserList(
        animesChecked,
        userAnimeList ?? null,
        mode,
    );

    const showToggle = !!userAnimeList && userAnimeList.animeList.length > 0;

    const watchingMap = buildWatchingMap(userAnimeList);
    const activeDay = keyToDay(selectedDay);
    const isSelectedToday = selectedDay === todayKey();

    const countByDay = useCallback(
        (key: DayKey) =>
            animesAfterFilter.filter((anime) => anime.schedule === key).length,
        [animesAfterFilter],
    );

    const selectedDayAnimes = animesAfterFilter.filter(
        (anime) => anime.schedule === selectedDay,
    );

    const orderedDays = useMemo(() => daysStartingToday(), []);

    const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

    const focusTab = useCallback((index: number) => {
        const day = orderedDays[index];
        if (!day) return;
        setSelectedDay(day.key);
        tabRefs.current[index]?.focus();
    }, [orderedDays]);

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        const currentIndex = orderedDays.findIndex(
            (day) => day.key === selectedDay,
        );
        if (event.key === "ArrowRight" || event.key === "ArrowDown") {
            event.preventDefault();
            focusTab((currentIndex + 1) % orderedDays.length);
        } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
            event.preventDefault();
            focusTab(
                (currentIndex - 1 + orderedDays.length) % orderedDays.length,
            );
        } else if (event.key === "Home") {
            event.preventDefault();
            focusTab(0);
        } else if (event.key === "End") {
            event.preventDefault();
            focusTab(orderedDays.length - 1);
        }
    };

    return (
        <div className="w-full">
            {showToggle && (
                <div className="flex justify-center lg:justify-end mb-4">
                    <AiringSwitch
                        onChange={(value) =>
                            setMode(value === "following" ? "mine" : "all")
                        }
                    />
                </div>
            )}

            {hasError && (
                <div className="w-full text-center text-status-error text-body-sm mt-4">
                    Ocurrió un problema al cargar los animes. Intentá
                    nuevamente más tarde.
                </div>
            )}

            <div className="flex flex-col lg:flex-row gap-4 lg:gap-8 min-w-0">
                <div
                    role="tablist"
                    aria-label="Días de emisión"
                    onKeyDown={handleKeyDown}
                    className="flex flex-row lg:flex-col gap-1 lg:w-48 lg:shrink-0 lg:sticky lg:top-24 lg:self-start overflow-x-auto lg:overflow-visible pb-1 lg:pb-0 min-w-0"
                >
                    {orderedDays.map((day, index) => {
                        const count = countByDay(day.key);
                        const isActive = day.key === selectedDay;
                        const isTodayDay = day.key === todayKey();
                        const tabLabel = `${day.label}${isTodayDay ? " (Hoy)" : ""}: ${count} estreno${count !== 1 ? "s" : ""}`;

                        return (
                            <button
                                key={day.key}
                                ref={(element) => {
                                    tabRefs.current[index] = element;
                                }}
                                type="button"
                                role="tab"
                                aria-selected={isActive}
                                aria-controls="day-panel"
                                id={`tab-${day.key}`}
                                tabIndex={isActive ? 0 : -1}
                                aria-label={tabLabel}
                                onClick={() => setSelectedDay(day.key)}
                                className={`
                                    relative flex flex-col lg:flex-row items-center lg:items-baseline gap-1 lg:gap-3
                                    shrink-0 w-16 sm:w-20 lg:w-full
                                    px-2 py-2 lg:px-3 lg:py-2.5
                                    rounded-lg border text-center lg:text-left
                                    transition-colors duration-fast
                                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/60
                                    ${
                                        isActive
                                            ? "bg-bg-tertiary border-border-strong shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
                                            : "border-transparent hover:bg-bg-tertiary/60"
                                    }
                                `}
                            >
                                <span
                                    aria-hidden="true"
                                    className={`hidden lg:block absolute left-0 top-2.5 bottom-2.5 w-0.5 rounded-full ${
                                        isActive ? "bg-accent-primary" : "bg-transparent"
                                    }`}
                                />
                                <span
                                    className={`text-caption leading-none lg:w-8 ${
                                        isActive
                                            ? "text-text-secondary"
                                            : "text-text-tertiary"
                                    }`}
                                >
                                    {day.short}
                                </span>
                                <span
                                    className={`text-lg leading-tight font-medium tabular-nums ${
                                        isActive
                                            ? "text-text-primary"
                                            : "text-text-secondary"
                                    }`}
                                >
                                    {getDateNumberForDay(day.key)}
                                </span>
                                <span className="flex items-baseline gap-2 lg:ml-auto">
                                    {isTodayDay && (
                                        <span className="hidden lg:inline font-mono text-caption text-accent-ink">
                                            hoy
                                        </span>
                                    )}
                                    <span
                                        className={`font-mono text-caption tabular-nums ${
                                            count > 0
                                                ? "text-text-secondary"
                                                : "text-text-muted"
                                        }`}
                                    >
                                        {count} ep
                                    </span>
                                </span>
                                {isTodayDay && (
                                    <span
                                        aria-hidden="true"
                                        className="lg:hidden absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-accent-primary"
                                    />
                                )}
                            </button>
                        );
                    })}
                </div>

                <div
                    role="tabpanel"
                    id="day-panel"
                    aria-labelledby="day-heading"
                    className="flex-1 min-w-0 @container"
                >
                    <div className="flex flex-wrap items-baseline justify-between gap-3 mb-4">
                        <div className="flex items-baseline gap-2">
                            <h3
                                id="day-heading"
                                className="text-heading-md text-text-primary"
                            >
                                {activeDay.label}
                            </h3>
                            {isSelectedToday && (
                                <span className="font-mono text-caption text-accent-ink">
                                    hoy
                                </span>
                            )}
                            <span className="text-body-sm text-text-tertiary tabular-nums">
                                · {selectedDayAnimes.length} estreno
                                {selectedDayAnimes.length !== 1 ? "s" : ""}
                            </span>
                        </div>
                        <Link
                            href={`/en-emision?day=${activeDay.slug}`}
                            className="inline-flex items-center gap-2 text-body-sm text-text-secondary hover:text-text-primary transition-colors duration-fast rounded-md"
                        >
                            Ver día completo
                            <FiArrowRight className="w-4 h-4" aria-hidden="true" />
                        </Link>
                    </div>

                    <div
                        key={selectedDay}
                        className="animate-fade-in motion-reduce:animate-none"
                    >
                        {selectedDayAnimes.length > 0 ? (
                            <div className="max-h-[calc(2*(100cqw_-_10px_-_(var(--cols)_-_1)*var(--gap))/var(--cols)*3/2_+_var(--gap))] overflow-y-auto overflow-x-hidden [scrollbar-gutter:stable] [--cols:2] [--gap:8px] sm:[--cols:3] sm:[--gap:12px] md:[--cols:4] xl:[--cols:5] 2xl:[--gap:16px]">
                                <div className="grid grid-cols-[repeat(var(--cols),minmax(0,1fr))] gap-[var(--gap)]">
                                    {selectedDayAnimes.map((anime) => {
                                        const item =
                                            anime.idMal != null
                                                ? watchingMap.get(anime.idMal)
                                                : undefined;
                                        return (
                                            <AnimeLi
                                                key={anime.id}
                                                id={anime.id}
                                                episode={
                                                    anime.nextAiringEpisode
                                                        ?.episode ?? 0
                                                }
                                                airingAt={
                                                    anime.nextAiringEpisode
                                                        ?.airingAt
                                                }
                                                coverImage={
                                                    anime.coverImage
                                                        .extraLarge ||
                                                    anime.coverImage.large ||
                                                    "/coverImagePlaceholder.png"
                                                }
                                                title={
                                                    anime.title.romaji ||
                                                    anime.title.english ||
                                                    "Título Desconocido"
                                                }
                                                isAuthenticated={
                                                    isAuthenticated
                                                }
                                                idMal={anime.idMal}
                                                inList={!!item}
                                                episodesWatched={
                                                    item?.episodesWatched
                                                }
                                                status={
                                                    item?.status ?? "watching"
                                                }
                                                score={item?.score ?? 0}
                                                nextEpisode={
                                                    anime.nextAiringEpisode
                                                        ?.episode
                                                }
                                            />
                                        );
                                    })}
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
                                <FiCalendar
                                    className="w-6 h-6 text-text-tertiary"
                                    aria-hidden="true"
                                />
                                <p className="text-body-md text-text-secondary">
                                    {mode === "mine"
                                        ? "No tenés animes en emisión en tu lista para este día"
                                        : "No hay animes programados para este día"}
                                </p>
                                <Link
                                    href="/animes"
                                    className="mt-1 inline-flex h-9 items-center justify-center px-4 text-body-sm font-medium rounded-lg bg-bg-tertiary border border-border-default text-text-primary hover:bg-bg-quaternary transition-colors duration-fast"
                                >
                                    Explorar catálogo
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
