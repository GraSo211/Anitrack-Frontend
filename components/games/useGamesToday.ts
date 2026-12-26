"use client";

import { useCallback, useEffect, useState } from "react";
import type { GamesToday } from "@/types/games/Game";

/** Estado de los juegos de hoy para este jugador. */
export function useGamesToday() {
    const [today, setToday] = useState<GamesToday | null>(null);
    const [failed, setFailed] = useState(false);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const request = new AbortController();
        fetch("/api/games/today", { signal: request.signal })
            .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
            .then((data: GamesToday) => setToday(data))
            .catch(() => {
                if (!request.signal.aborted) setFailed(true);
            });
        return () => request.abort();
    }, [attempt]);

    const retry = useCallback(() => {
        setFailed(false);
        setAttempt((n) => n + 1);
    }, []);

    return { today, failed, retry };
}
