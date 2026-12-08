import React from "react";

import { getReleasingAnimes } from "@/actions/animes/getReleasingAnimes";

import AnimeWeek from "./AnimeWeek";
import { AnimeReleasing } from "@/types/anime/Anime";
import { airingDayKeyFromTimestamp } from "@/utils/airingDays";

const convertTodayEmision = (animes: AnimeReleasing[]) =>
    animes.map((anime) =>
        anime.nextAiringEpisode
            ? {
                  ...anime,
                  schedule: airingDayKeyFromTimestamp(
                      anime.nextAiringEpisode.airingAt,
                  ),
              }
            : anime,
    );

export default async function AiringAnimeTable() {
    const animesRaw: AnimeReleasing[] | null = await getReleasingAnimes();

    if (!animesRaw || animesRaw.length === 0) {
        return (
            <div className="container">
                <h2 className="text-heading-xl text-text-primary">
                    En emisión esta semana
                </h2>
                <p className="mt-3 text-body-md text-status-error">
                    No se pudieron cargar los animes en emisión.
                </p>
                <p className="mt-1 text-body-sm text-text-secondary">
                    Intentá nuevamente más tarde.
                </p>
            </div>
        );
    }

    const animes = convertTodayEmision(animesRaw);

    return (
        <div className="container">
            <div className="mb-6">
                <h2 className="text-heading-xl text-text-primary">
                    En emisión esta semana
                </h2>
                <p className="mt-1 text-body-md text-text-secondary">
                    Qué episodio sale cada día, a tu hora local
                </p>
            </div>
            <div className="rounded-2xl bg-bg-secondary border border-border-default p-4 sm:p-6">
                <AnimeWeek animes={animes} />
            </div>
        </div>
    );
}
