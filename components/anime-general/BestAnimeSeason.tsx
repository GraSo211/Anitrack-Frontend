import { getTopSeasonAnime } from "@/actions/animes/getTopSeasonAnime";
import { AnimeTopSeason } from "@/types/anime/Anime";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import { FiArrowRight, FiStar, FiUsers } from "react-icons/fi";

export default async function BestAnimeSeason() {
    const anime: AnimeTopSeason | null = await getTopSeasonAnime();
    if (!anime) return null;

    const title = anime.title?.english || anime.title?.romaji || "Sin título";

    return (
        <div className="container text-text-primary">
            <div className="mb-6">
                <h2 className="text-heading-xl">El mejor valorado de la temporada</h2>
                <p className="mt-1 text-body-md text-text-secondary">Según la puntuación media en AniList</p>
            </div>

            <Link
                href={`/anime/a-${anime.id}`}
                aria-label={`Ver ${title}`}
                className="group relative block w-full h-80 lg:h-96 rounded-2xl overflow-hidden border border-border-default bg-bg-tertiary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary"
            >
                {anime.bannerImage && (
                    <Image
                        src={anime.bannerImage}
                        alt={title}
                        fill
                        sizes="(max-width: 1400px) 100vw, 1400px"
                        className="object-cover"
                    />
                )}

                <div className="absolute inset-0 bg-linear-to-t from-overlay-dark/90 via-overlay-dark/40 to-transparent transition-opacity duration-normal group-hover:opacity-90" />

                <div className="absolute inset-x-0 bottom-0 p-6 lg:p-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between text-text-light">
                    <div className="min-w-0">
                        <h3 className="text-2xl lg:text-3xl font-medium leading-tight text-balance">{title}</h3>
                        <div className="mt-2 flex items-center gap-4 text-body-sm text-text-light/75 tabular-nums">
                            <span className="inline-flex items-center gap-2">
                                <FiStar className="w-4 h-4" aria-hidden="true" />
                                {anime.averageScore != null ? `${anime.averageScore}%` : "—"}
                            </span>
                            <span className="inline-flex items-center gap-2">
                                <FiUsers className="w-4 h-4" aria-hidden="true" />
                                {anime.popularity != null ? `${anime.popularity.toLocaleString("es")} en listas` : "—"}
                            </span>
                        </div>
                    </div>

                    <span className="inline-flex shrink-0 items-center gap-2 text-body-sm font-medium text-text-light/90 group-hover:text-text-light transition-colors duration-fast">
                        Ver anime
                        <FiArrowRight className="w-4 h-4" aria-hidden="true" />
                    </span>
                </div>
            </Link>
        </div>
    );
}
