"use client";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { addAnimeToList } from "@/actions/anime-list/addAnimeToList";
import { modifyAnimeToList } from "@/actions/anime-list/modifyAnimeToList";
import { getMyAnimeStatus } from "@/actions/anime-list/getMyAnimeStatus";
import { useSession } from "@/components/general-components/useSession";
import { AnimeStatus, Status } from "@/types/anime/Anime";

interface Props {
    /** Omitted, the user's status is loaded on the client once the session is known. */
    animeStatus?: AnimeStatus | null;
    /** Omitted, the session is looked up on the client. */
    isAuthenticated?: boolean;
    id: number;
    episodes?: number;
    nextEpisode?: number;
    children: ReactNode;
}

interface ContextValue {
    isAuthenticated: boolean;
    status: Status | null;
    score: number;
    numEpisodes: number;
    watched: boolean[];
    consecutive: boolean;
    loading: boolean;
    total: number;
    handleAdd: () => Promise<void>;
    sync: (newStatus: Status, newScore: number, newEpisodes: number) => Promise<void>;
    toggleEpisode: (episodeNumber: number) => void;
    toggleConsecutive: () => void;
}

const AnimeStatusContext = createContext<ContextValue | null>(null);

export function AnimeStatusProvider({ animeStatus: animeStatusProp, isAuthenticated: isAuthenticatedProp, id, episodes, nextEpisode, children }: Props) {
    const session = useSession(isAuthenticatedProp === undefined);
    const isAuthenticated = isAuthenticatedProp ?? session === "authenticated";
    const [loadedStatus, setLoadedStatus] = useState<AnimeStatus | null>(null);
    const animeStatus = animeStatusProp === undefined ? loadedStatus : animeStatusProp;

    useEffect(() => {
        if (animeStatusProp !== undefined || !isAuthenticated || !id) return;
        let cancelled = false;
        getMyAnimeStatus(id).then((data) => {
            if (!cancelled) setLoadedStatus(data);
        });
        return () => {
            cancelled = true;
        };
    }, [animeStatusProp, isAuthenticated, id]);

    const [status, setStatus] = useState<Status | null>(null);
    const [score, setScore] = useState<number>(0);
    const [numEpisodes, setNumEpisodes] = useState<number>(0);
    const [watched, setWatched] = useState<boolean[]>([]);
    const [consecutive, setConsecutive] = useState<boolean>(true);
    const [loading, setLoading] = useState(false);

    const total = Math.max(episodes ?? 0, animeStatus?.numEpisodes ?? 0, nextEpisode ?? 0);

    useEffect(() => {
        if (animeStatus) {
            setStatus(animeStatus.status);
            setScore(animeStatus.score);
            setNumEpisodes(animeStatus.numEpisodes);
            const len = Math.max(episodes ?? 0, animeStatus.numEpisodes, nextEpisode ?? 0);
            if (len > 0) setWatched(Array.from({ length: len }, (_, i) => i < animeStatus.numEpisodes));
        } else {
            setStatus(null);
            setWatched([]);
        }
    }, [animeStatus, episodes, nextEpisode]);

    const sync = async (newStatus: Status, newScore: number, newEpisodes: number) => {
        if (!isAuthenticated) return;
        setLoading(true);
        setStatus(newStatus);
        let ne = newEpisodes;
        if (newStatus === "completed" && total > 0) ne = total;
        await modifyAnimeToList(id, newStatus, newScore, ne);
        setNumEpisodes(ne);
        if (total > 0) setWatched(Array.from({ length: total }, (_, i) => i < ne));
        setLoading(false);
    };

    const handleAdd = async () => {
        if (!isAuthenticated) return;
        setLoading(true);
        const res = await addAnimeToList(id);
        if (res) {
            setStatus(res.status);
            setScore(res.score);
            setNumEpisodes(res.numEpisodes);
            const len = Math.max(episodes ?? 0, res.numEpisodes, nextEpisode ?? 0);
            if (len > 0) setWatched(Array.from({ length: len }, (_, i) => i < res.numEpisodes));
        }
        setLoading(false);
    };

    const toggleEpisode = (k: number) => {
        const idx = k - 1;
        const next = [...watched];
        let count: number;
        if (consecutive) {
            if (watched[idx]) {
                for (let i = idx; i < next.length; i++) next[i] = false;
                count = idx;
            } else {
                for (let i = 0; i <= idx; i++) next[i] = true;
                count = idx + 1;
            }
        } else {
            next[idx] = !watched[idx];
            count = next.filter(Boolean).length;
        }
        setWatched(next);
        setNumEpisodes(count);
        if (status) sync(status, score, count);
    };

    const toggleConsecutive = () => {
        const nxt = !consecutive;
        if (nxt) {
            const count = watched.filter(Boolean).length;
            const len = Math.max(total, watched.length);
            setWatched(Array.from({ length: len }, (_, i) => i < count));
        }
        setConsecutive(nxt);
    };

    return (
        <AnimeStatusContext.Provider
            value={{ isAuthenticated, status, score, numEpisodes, watched, consecutive, loading, total, handleAdd, sync, toggleEpisode, toggleConsecutive }}
        >
            {children}
        </AnimeStatusContext.Provider>
    );
}

export function useAnimeStatus() {
    const ctx = useContext(AnimeStatusContext);
    if (!ctx) throw new Error("useAnimeStatus debe usarse dentro de AnimeStatusProvider");
    return ctx;
}
