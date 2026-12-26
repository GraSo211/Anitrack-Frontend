"use client";

import { useState } from "react";
import { FiCheck } from "react-icons/fi";
import { addAnimeToList } from "@/actions/anime-list/addAnimeToList";
import { getMyAnimeStatus } from "@/actions/anime-list/getMyAnimeStatus";
import { modifyAnimeToList } from "@/actions/anime-list/modifyAnimeToList";
import { withAutoDates } from "@/utils/autoDates";
import { markListChanged } from "@/utils/listFreshness";

interface Props {
    isAuthenticated?: boolean;
    idMal?: number | null;
    inList: boolean;
    episodesWatched?: number | null;
    nextEpisode: number;
    className?: string;
}

export default function MarkPreviousEpisodeButton({
    isAuthenticated,
    idMal,
    inList,
    episodesWatched,
    nextEpisode,
    className,
}: Props) {
    const target = nextEpisode - 1;
    const [marking, setMarking] = useState(false);
    const [feedback, setFeedback] = useState<"success" | "error" | null>(null);
    const [watchedUpTo, setWatchedUpTo] = useState<number | null>(
        inList ? (episodesWatched ?? 0) : null,
    );

    if (!isAuthenticated || !idMal || target < 1) return null;

    const upToDate = watchedUpTo != null && watchedUpTo >= target;

    const handleMark = async () => {
        if (marking || upToDate || !isAuthenticated || !idMal) return;
        setMarking(true);
        try {
            const saved = inList ? await getMyAnimeStatus(idMal) : await addAnimeToList(idMal);
            if (!saved?.status) throw new Error("status unavailable");
            if (saved.numEpisodes < target) {
                const update = withAutoDates(saved, {
                    status: inList ? saved.status : "watching",
                    numEpisodes: target,
                });
                if (!(await modifyAnimeToList(idMal, update))) throw new Error("modify failed");
            }
            markListChanged();
            setWatchedUpTo(Math.max(saved.numEpisodes, target));
            setFeedback("success");
        } catch (error) {
            console.error("Fallo al marcar episodio:", error);
            setFeedback("error");
        } finally {
            setMarking(false);
        }
    };

    return (
        <button
            type="button"
            onClick={handleMark}
            onAnimationEnd={() => setFeedback(null)}
            disabled={marking || upToDate}
            aria-label={
                upToDate
                    ? `Al día con el episodio ${target}`
                    : `Marcar episodio ${target} como visto`
            }
            className={`reveal-on-hover inline-flex items-center gap-1 rounded-md px-2 py-1 text-caption font-medium transition-[background-color,opacity,transform] duration-fast ${
                upToDate
                    ? "bg-overlay-dark/80 text-status-success cursor-default"
                    : "bg-accent-primary text-text-light hover:bg-accent-primary-hover cursor-pointer active:scale-[0.97]"
            } ${marking ? "opacity-60" : ""} ${
                feedback === "success"
                    ? "animate-pop"
                    : feedback === "error"
                      ? "animate-shake"
                      : ""
            } ${className ?? ""}`}
        >
            {marking ? (
                <svg
                    className="animate-spin w-3.5 h-3.5"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                >
                    <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                    />
                    <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                </svg>
            ) : (
                <FiCheck className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            {upToDate ? `EP ${target} visto` : `Marcar EP ${target}`}
        </button>
    );
}
