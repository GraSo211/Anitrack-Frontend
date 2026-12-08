"use client";

import Link from "next/link";
import CoverImageWithFallback from "@/components/general-components/CoverImageWithFallback";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { FiCalendar, FiCheck, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { AnimeList, AnimeReleasing } from "@/types/anime/Anime";
import AiringSwitch from "@/components/anime-general/table/AiringSwitch";
import Button from "@/components/general-components/Button";
import MarkPreviousEpisodeButton from "@/components/airingAnime/MarkPreviousEpisodeButton";
import { buildWatchingMap } from "@/utils/animeWatchingMap";
import {
    CalendarFilterMode,
    filterAnimesByUserList,
} from "@/components/airingAnime/filterAnimesByUserList";
import {
    daysStartingToday,
    adjacentKey,
    airingDayKeyFromTimestamp,
    getDateNumberForDay,
    keyToDay,
    slugToKey,
    todayKey,
    type DayKey,
} from "@/utils/airingDays";

interface Props {
    animes: AnimeReleasing[] | null;
    userAnimeList?: AnimeList | null;
    isAuthenticated?: boolean;
}

const formatCountdown = (seconds: number) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (days > 0) return `${days}d ${hours}h ${minutes}m`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
};

const formatHHMM = (unix: number) =>
    new Date(unix * 1000).toLocaleTimeString("es", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
    });

export default function AiringAnimeDay({
    animes,
    userAnimeList,
    isAuthenticated,
}: Props) {
    const router = useRouter();
    const dayParam = useSearchParams().get("day");
    const [mode, setMode] = useState<CalendarFilterMode>("all");

    const activeKey = slugToKey(dayParam);
    const activeDay = keyToDay(activeKey);
    const isToday = activeKey === todayKey();

    const animesChecked: AnimeReleasing[] = Array.isArray(animes)
        ? animes.map((anime) =>
              anime.nextAiringEpisode
                  ? {
                        ...anime,
                        schedule: airingDayKeyFromTimestamp(
                            anime.nextAiringEpisode.airingAt,
                        ),
                    }
                  : anime,
          )
        : [];

    const animesAfterFilter = filterAnimesByUserList(
        animesChecked,
        userAnimeList ?? null,
        mode,
    );

    const animesOfDay = animesAfterFilter.filter(
        (anime) => anime.schedule === activeKey,
    );

    const countByDay = (key: DayKey) =>
        animesAfterFilter.filter((anime) => anime.schedule === key).length;

    const watchingMap = buildWatchingMap(userAnimeList);

    const showToggle = !!userAnimeList && userAnimeList.animeList.length > 0;

    const navigateTo = (key: typeof activeKey) =>
        router.push(`/en-emision?day=${keyToDay(key).slug}`);

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.key === "ArrowLeft") {
            event.preventDefault();
            navigateTo(adjacentKey(activeKey, -1));
        }
        if (event.key === "ArrowRight") {
            event.preventDefault();
            navigateTo(adjacentKey(activeKey, 1));
        }
    };

    return (
        <div
            className="flex flex-col gap-6"
            role="region"
            aria-label="Calendario de estrenos"
            tabIndex={0}
            onKeyDown={handleKeyDown}
        >
            <div className="flex items-center gap-2">
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Día anterior"
                    onClick={() => navigateTo(adjacentKey(activeKey, -1))}
                    leftIcon={<FiChevronLeft className="w-[18px] h-[18px]" aria-hidden="true" />}
                />

                <div className="flex-1 overflow-x-auto">
                    <div className="flex w-max min-w-full justify-between gap-1">
                        {daysStartingToday().map((day) => {
                            const isActive = day.key === activeKey;
                            const isTodayDay = day.key === todayKey();
                            const count = countByDay(day.key);

                            return (
                                <Link
                                    key={day.key}
                                    href={`/en-emision?day=${day.slug}`}
                                    aria-current={isActive ? "page" : undefined}
                                    className={`relative flex w-20 shrink-0 flex-col items-center gap-1 rounded-lg border py-2 transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/60 ${
                                        isActive
                                            ? "bg-bg-tertiary border-border-strong shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
                                            : "border-transparent hover:bg-bg-tertiary/60"
                                    }`}
                                >
                                    <span className={`text-caption leading-none ${isActive ? "text-text-secondary" : "text-text-tertiary"}`}>
                                        {isTodayDay ? <span className="font-mono text-accent-ink">hoy</span> : day.short}
                                    </span>
                                    <span className={`text-lg leading-tight font-medium tabular-nums ${isActive ? "text-text-primary" : "text-text-secondary"}`}>
                                        {getDateNumberForDay(day.key)}
                                    </span>
                                    <span className={`font-mono text-caption leading-none tabular-nums ${count > 0 ? "text-text-secondary" : "text-text-muted"}`}>
                                        {count} ep
                                    </span>
                                    <span
                                        aria-hidden="true"
                                        className={`absolute inset-x-3 bottom-0 h-0.5 rounded-full ${isActive ? "bg-accent-primary" : "bg-transparent"}`}
                                    />
                                </Link>
                            );
                        })}
                    </div>
                </div>

                <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Día siguiente"
                    onClick={() => navigateTo(adjacentKey(activeKey, 1))}
                    leftIcon={<FiChevronRight className="w-[18px] h-[18px]" aria-hidden="true" />}
                />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-baseline gap-2">
                    <h2 className="text-heading-md text-text-primary">
                        {activeDay.label}
                    </h2>
                    {isToday && (
                        <span className="font-mono text-caption text-accent-ink">hoy</span>
                    )}
                    <span className="text-body-sm text-text-tertiary tabular-nums">
                        · {animesOfDay.length} estreno
                        {animesOfDay.length !== 1 ? "s" : ""}
                    </span>
                </div>

                <div className="flex items-center gap-2">
                    {!isToday && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => navigateTo(todayKey())}
                        >
                            Ir a hoy
                        </Button>
                    )}
                    {showToggle && (
                        <AiringSwitch
                            onChange={(value) =>
                                setMode(value === "following" ? "mine" : "all")
                            }
                        />
                    )}
                </div>
            </div>

            <div key={activeKey} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 animate-fade-in motion-reduce:animate-none">
                {animesOfDay.map((anime) => {
                    const title =
                        anime.title.english ??
                        anime.title.romaji ??
                        "Título desconocido";

                    const cover =
                        anime.coverImage.extraLarge ??
                        anime.coverImage.large ??
                        anime.coverImage.medium ??
                        "/coverImagePlaceholder.png";

                    const airing = anime.nextAiringEpisode;
                    const isSoon = !!airing && airing.timeUntilAiring < 3600;
                    const item =
                        anime.idMal != null
                            ? watchingMap.get(anime.idMal)
                            : undefined;
                    const inList = !!item;

                    return (
                        <div
                            key={anime.id}
                            className="group relative flex flex-col overflow-hidden rounded-xl border border-border-default bg-bg-secondary card-hover"
                        >
                            <Link
                                href={`/anime/a-${anime.id}`}
                                aria-label={title}
                                className="flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent-primary/60"
                            >
                                <div className="relative aspect-[2/3] w-full bg-bg-tertiary">
                                    <CoverImageWithFallback
                                        src={cover}
                                        alt={title}
                                        fill
                                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, (max-width: 1280px) 25vw, 20vw"
                                        className="object-cover text-transparent"
                                    />

                                    {airing && (
                                        <span
                                            suppressHydrationWarning
                                            className="airing-ep-badge absolute top-2 left-2 rounded bg-overlay-dark/75 px-1.5 py-0.5 font-mono text-caption leading-4 text-text-light tabular-nums"
                                        >
                                            EP {String(airing.episode).padStart(2, "0")}
                                            <span className="text-text-light/70">
                                                {" · "}
                                                {formatHHMM(airing.airingAt)}
                                            </span>
                                        </span>
                                    )}

                                    {inList && (
                                        <span
                                            className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-overlay-dark/75 text-status-success"
                                            title="En tu lista"
                                        >
                                            <FiCheck className="h-3.5 w-3.5" aria-hidden="true" />
                                            <span className="sr-only">En tu lista</span>
                                        </span>
                                    )}
                                </div>

                                <div className="flex flex-col gap-1 p-3">
                                    <h3
                                        className="text-body-sm font-medium leading-5 text-text-primary line-clamp-2"
                                        title={title}
                                    >
                                        {title}
                                    </h3>

                                    {airing && (
                                        <p
                                            suppressHydrationWarning
                                            className={`font-mono text-caption tabular-nums ${isSoon ? "text-accent-ink" : "text-text-tertiary"}`}
                                        >
                                            en {formatCountdown(airing.timeUntilAiring)}
                                        </p>
                                    )}
                                </div>
                            </Link>

                            {airing && (
                                <MarkPreviousEpisodeButton
                                    isAuthenticated={isAuthenticated}
                                    idMal={anime.idMal}
                                    inList={inList}
                                    episodesWatched={item?.episodesWatched}
                                    status={item?.status ?? "watching"}
                                    score={item?.score ?? 0}
                                    nextEpisode={airing.episode}
                                    className="absolute bottom-3 right-3 z-20"
                                />
                            )}
                        </div>
                    );
                })}
            </div>

            {animesOfDay.length === 0 && (
                <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
                    <FiCalendar className="w-6 h-6 text-text-tertiary" aria-hidden="true" />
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
    );
}
