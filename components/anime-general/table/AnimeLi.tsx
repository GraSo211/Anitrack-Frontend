"use client";

import CoverImageWithFallback from "@/components/general-components/CoverImageWithFallback";
import Link from "next/link";
import React from "react";
import MarkPreviousEpisodeButton from "@/components/airingAnime/MarkPreviousEpisodeButton";

interface Props {
    coverImage: string;
    title: string;
    id: number;
    episode: number;
    airingAt?: number;
    isAuthenticated?: boolean;
    idMal?: number | null;
    inList?: boolean;
    episodesWatched?: number | null;
    status?: string;
    score?: number;
    nextEpisode?: number;
}

const formatAiringTime = (airingAt: number) =>
    new Date(airingAt * 1000).toLocaleTimeString("es", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
    });

export default function AnimeLi({
    coverImage,
    title,
    id,
    episode,
    airingAt,
    isAuthenticated,
    idMal,
    inList = false,
    episodesWatched,
    status = "watching",
    score = 0,
    nextEpisode,
}: Props) {
    return (
        <div className="group relative aspect-[2/3] overflow-hidden rounded-lg border border-border-default bg-bg-tertiary card-hover">
            <Link
                href={`/anime/a-${id}`}
                aria-label={title}
                title={title}
                className="absolute inset-0 flex flex-col justify-end"
            >
                <CoverImageWithFallback
                    src={coverImage}
                    alt={title}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1280px) 25vw, 20vw"
                    loading="lazy"
                    className="object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-overlay-dark/90 to-transparent" />
                <span className="anime-li-ep-badge absolute top-2 left-2 rounded bg-overlay-dark/75 px-1.5 py-0.5 font-mono text-caption leading-4 text-text-light tabular-nums">
                    EP {String(episode).padStart(2, "0")}
                    {airingAt != null && (
                        <span suppressHydrationWarning className="text-text-light/70">
                            {" · "}
                            {formatAiringTime(airingAt)}
                        </span>
                    )}
                </span>
                <div className="relative px-3 pb-3">
                    <p
                        className="text-caption sm:text-body-sm font-medium leading-5 text-text-light line-clamp-2"
                        title={title}
                    >
                        {title}
                    </p>
                </div>
            </Link>
            {nextEpisode && (
                <MarkPreviousEpisodeButton
                    isAuthenticated={isAuthenticated}
                    idMal={idMal}
                    inList={inList}
                    episodesWatched={episodesWatched}
                    status={status}
                    score={score}
                    nextEpisode={nextEpisode}
                    className="absolute bottom-3 right-3 z-10"
                />
            )}
        </div>
    );
}
