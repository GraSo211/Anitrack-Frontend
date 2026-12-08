"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import { useMemo, useState } from "react";
import { FiTrendingUp, FiAward, FiStar, FiArrowRight } from "react-icons/fi";

import Button from "@/components/general-components/Button";
import { AnimeCard } from "@/types/anime/Anime";

type Tab = "popular" | "topRated";

interface Props {
    popular: AnimeCard[];
    topRated: AnimeCard[];
}

const ENTITIES: Record<string, string> = {
    "&amp;": "&",
    "&lt;": "<",
    "&gt;": ">",
    "&quot;": '"',
    "&#39;": "'",
    "&nbsp;": " ",
};

const toPlainText = (html: string | null | undefined) =>
    (html ?? "")
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<[^>]*>/g, "")
        .replace(/&(?:amp|lt|gt|quot|#39|nbsp);/g, (entity) => ENTITIES[entity] ?? entity);

const getDisplayTitle = (anime: AnimeCard) =>
    anime.title.english?.trim() || anime.title.romaji?.trim() || "Sin título";

const getHeroBackground = (anime: AnimeCard) =>
    anime.bannerImage ||
    anime.coverImage?.extraLarge ||
    anime.coverImage?.large ||
    anime.coverImage?.medium ||
    "/coverImagePlaceholder.png";

const getPosterSrc = (anime: AnimeCard) =>
    anime.coverImage?.medium || anime.coverImage?.large || anime.coverImage?.extraLarge || "/coverImagePlaceholder.png";

export default function DiscoverBoard({ popular, topRated }: Props) {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<Tab>(() => (popular.length ? "popular" : "topRated"));
    const [selectedId, setSelectedId] = useState<number>(() =>
        popular.length ? popular[0].id : topRated[0]?.id ?? 0
    );

    const list = useMemo(() => (activeTab === "popular" ? popular : topRated), [activeTab, popular, topRated]);

    const selectedAnime = useMemo(
        () => list.find((anime) => anime.id === selectedId) ?? list[0],
        [list, selectedId]
    );

    const handleTabChange = (tab: Tab) => {
        const nextList = tab === "popular" ? popular : topRated;
        setActiveTab(tab);
        setSelectedId(nextList[0]?.id ?? 0);
    };

    if (!selectedAnime) {
        return null;
    }

    return (
        <section id="descubrir" className="w-full" aria-label="Descubrir">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-6">
                <div>
                    <h2 className="text-heading-xl text-text-primary">Descubrir</h2>
                    <p className="mt-1 text-body-md text-text-secondary">
                        Lo más popular y lo mejor valorado de todos los tiempos
                    </p>
                </div>

                <div
                    role="tablist"
                    aria-label="Filtros de descubrimiento"
                    className="flex items-center w-full sm:w-auto gap-1 p-1 rounded-xl bg-bg-secondary border border-border-default"
                >
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "popular"}
                        onClick={() => handleTabChange("popular")}
                        className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-lg whitespace-nowrap text-caption sm:text-body-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-accent-primary/50 ${
                            activeTab === "popular"
                                ? "bg-bg-quaternary text-text-primary"
                                : "text-text-tertiary hover:text-text-secondary"
                        }`}
                    >
                        <FiTrendingUp className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
                        Más populares
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "topRated"}
                        onClick={() => handleTabChange("topRated")}
                        className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-lg whitespace-nowrap text-caption sm:text-body-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-accent-primary/50 ${
                            activeTab === "topRated"
                                ? "bg-bg-quaternary text-text-primary"
                                : "text-text-tertiary hover:text-text-secondary"
                        }`}
                    >
                        <FiAward className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
                        Mejor valorados
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[2fr_3fr] gap-4 lg:h-[560px]">
                <div className="flex flex-col bg-bg-secondary border border-border-default rounded-2xl overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-border-default">
                        <h3 className="text-body-md font-medium text-text-primary">Ranking</h3>
                        <span className="font-mono text-caption text-text-tertiary">Top 10</span>
                    </div>
                    <div className="relative flex-1 min-h-0">
                        <div className="h-full p-2 space-y-1 lg:overflow-y-auto overflow-visible">
                        {list.map((anime, index) => {
                            const rank = index + 1;
                            const selected = selectedAnime.id === anime.id;
                            return (
                                <button
                                    key={anime.id}
                                    type="button"
                                    aria-current={selected ? "true" : undefined}
                                    onClick={() => setSelectedId(anime.id)}
                                    className={`w-full flex items-center gap-3 p-2 rounded-lg text-left transition-colors focus-visible:ring-2 focus-visible:ring-accent-primary/50 ${
                                        selected
                                            ? "bg-bg-tertiary border border-border-strong"
                                            : "hover:bg-bg-tertiary/60 border border-transparent"
                                    }`}
                                >
                                    <span
                                        className={`w-6 text-right font-mono text-body-sm tabular-nums ${
                                            selected ? "text-accent-ink" : "text-text-tertiary"
                                        }`}
                                    >
                                        #{rank}
                                    </span>
                                    <div className="relative w-10 h-14 flex-shrink-0 rounded-md overflow-hidden bg-bg-tertiary">
                                        <Image
                                            src={getPosterSrc(anime)}
                                            alt={`Portada de ${getDisplayTitle(anime)}`}
                                            fill
                                            sizes="64px"
                                            className="object-cover"
                                        />
                                    </div>
                                    <span className="flex-1 min-w-0 text-body-sm font-medium text-text-primary truncate">
                                        {getDisplayTitle(anime)}
                                    </span>
                                    <span className="hidden sm:inline font-mono text-caption text-text-tertiary">
                                        {anime.format ?? "—"}
                                    </span>
                                    <span className="flex items-center gap-1 text-body-sm text-text-secondary tabular-nums flex-shrink-0">
                                        <FiStar className="w-3.5 h-3.5 text-text-tertiary" aria-hidden="true" />
                                        {anime.averageScore ?? "—"}
                                        {anime.averageScore != null && "%"}
                                    </span>
                                </button>
                            );
                        })}
                        </div>
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden lg:block h-8 bg-linear-to-t from-bg-secondary to-transparent" aria-hidden="true" />
                    </div>
                </div>

                <div className="relative h-[420px] lg:h-full rounded-2xl overflow-hidden border border-border-default bg-bg-secondary">
                    <Image
                        src={getHeroBackground(selectedAnime)}
                        alt=""
                        fill
                        sizes="(max-width: 1024px) 100vw, 60vw"
                        className="object-cover"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-overlay-dark/95 via-overlay-dark/70 to-overlay-dark/10" aria-hidden="true" />

                    <div className="absolute top-4 left-4">
                        <span className="inline-flex items-center px-2 py-1 rounded bg-overlay-dark/75 font-mono text-caption text-text-light">
                            #{list.findIndex((anime) => anime.id === selectedAnime.id) + 1} Destacado
                        </span>
                    </div>

                    <div className="absolute bottom-0 left-0 right-0 p-6 flex flex-col gap-3">
                        <h3 className="text-heading-lg lg:text-heading-xl text-text-light line-clamp-2">
                            {getDisplayTitle(selectedAnime)}
                        </h3>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-body-sm text-text-light/75 tabular-nums">
                            <span className="font-mono text-caption">{selectedAnime.format ?? "—"}</span>
                            <span className="inline-flex items-center gap-1">
                                <FiStar className="w-3.5 h-3.5" aria-hidden="true" />
                                {selectedAnime.averageScore ?? "—"}
                                {selectedAnime.averageScore != null && "%"}
                            </span>
                            {!!selectedAnime.genres?.length && (
                                <span>{selectedAnime.genres.slice(0, 3).join(", ")}</span>
                            )}
                        </div>

                        <p className="text-body-sm text-text-light/80 line-clamp-3 max-w-2xl">
                            {toPlainText(selectedAnime.description) || "Sin sinopsis disponible."}
                        </p>

                        <div className="mt-1">
                            <Button
                                variant="primary"
                                size="md"
                                rightIcon={<FiArrowRight className="w-4 h-4" aria-hidden="true" />}
                                onClick={() => router.push(`/anime/a-${selectedAnime.id}`)}
                            >
                                Ver anime
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
