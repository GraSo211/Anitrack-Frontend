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
            <div className="w-full rounded-lg shadow-lg p-6 text-center">
                <h2 className="font-bold text-3xl mb-4 text-text-primary">
                    Animes en emisión
                </h2>
                <p className="text-status-error">
                    No se pudieron cargar los animes en emisión.
                </p>
                <p className="text-sm text-text-secondary mt-2">
                    Intentá nuevamente más tarde.
                </p>
            </div>
        );
    }

    const animes = convertTodayEmision(animesRaw);

    return (
        <div className="w-full relative rounded-lg bg-bg-secondary border border-border-default shadow-lg p-6 flex flex-col items-center">
            <h2 className="text-heading-xl font-bold text-text-primary mb-1">
                Animes{" "}
                <span className="gradient-text">en emisión</span>
            </h2>
            <p className="mb-2 text-body-sm text-text-secondary">
                Seguí los estrenos semanales de tus series favoritas
            </p>
            <AnimeWeek animes={animes} />
        </div>
    );
}
