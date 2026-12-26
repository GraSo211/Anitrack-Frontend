"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState, ReactNode } from "react";
import { addAnimeToList } from "@/actions/anime-list/addAnimeToList";
import { modifyAnimeToList } from "@/actions/anime-list/modifyAnimeToList";
import { getMyAnimeStatus } from "@/actions/anime-list/getMyAnimeStatus";
import { removeAnimeFromList } from "@/actions/anime-list/removeAnimeFromList";
import { useSession } from "@/components/general-components/useSession";
import { AnimeStatus, ListStatusUpdate, Status } from "@/types/anime/Anime";
import { localToday, withAutoDates } from "@/utils/autoDates";
import { markListChanged } from "@/utils/listFreshness";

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

interface Entry {
    status: Status | null;
    score: number;
    numEpisodes: number;
    rewatching: boolean;
    timesRewatched: number;
    comments: string;
    startDate: string;
    finishDate: string;
}

interface ContextValue extends Entry {
    isAuthenticated: boolean;
    watched: boolean[];
    consecutive: boolean;
    loading: boolean;
    error: string | null;
    total: number;
    handleAdd: () => Promise<void>;
    /** Saves only the given fields. On failure everything goes back to the last saved values. */
    update: (changes: ListStatusUpdate) => Promise<boolean>;
    remove: () => Promise<boolean>;
    toggleEpisode: (episodeNumber: number) => void;
    toggleConsecutive: () => void;
}

const EMPTY: Entry = { status: null, score: 0, numEpisodes: 0, rewatching: false, timesRewatched: 0, comments: "", startDate: "", finishDate: "" };
const SAVE_ERROR = "No se pudo guardar. Intentá de nuevo.";

const toEntry = (status: AnimeStatus): Entry => ({
    status: status.status,
    score: status.score,
    numEpisodes: status.numEpisodes,
    rewatching: status.rewatching ?? false,
    timesRewatched: status.timesRewatched ?? 0,
    comments: status.comments ?? "",
    startDate: status.startDate ?? "",
    finishDate: status.finishDate ?? "",
});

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

    const [entry, setEntry] = useState<Entry>(EMPTY);
    const [watched, setWatched] = useState<boolean[]>([]);
    const [consecutive, setConsecutive] = useState<boolean>(true);
    const [pending, setPending] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const saved = useRef<Entry>(EMPTY);
    const queue = useRef<Promise<unknown>>(Promise.resolve());
    const queued = useRef(0);

    const total = Math.max(episodes ?? 0, animeStatus?.numEpisodes ?? 0, nextEpisode ?? 0);

    const show = useCallback((next: Entry) => {
        setEntry(next);
        const length = next.status ? Math.max(total, next.numEpisodes) : total;
        setWatched(Array.from({ length }, (_, i) => i < next.numEpisodes));
    }, [total]);

    useEffect(() => {
        const loaded = animeStatus ? toEntry(animeStatus) : EMPTY;
        saved.current = loaded;
        show(loaded);
    }, [animeStatus, show]);

    const enqueue = (request: () => Promise<Entry | null>): Promise<boolean> => {
        setError(null);
        queued.current += 1;
        setPending(queued.current);
        const run = queue.current.then(async () => {
            const result = await request().catch(() => null);
            if (result) {
                saved.current = result;
                markListChanged();
            } else {
                setError(SAVE_ERROR);
            }
            queued.current -= 1;
            setPending(queued.current);
            if (queued.current === 0) show(saved.current);
            return result !== null;
        });
        queue.current = run;
        return run;
    };

    const update = async (requested: ListStatusUpdate) => {
        if (!isAuthenticated) return false;
        let changes = { ...requested };
        if (changes.status === "completed" && !(changes.rewatching ?? entry.rewatching) && total > 0) {
            changes.numEpisodes = total;
        }
        changes = withAutoDates(entry, changes);
        show({ ...entry, ...changes });
        return enqueue(async () => {
            if (!saved.current.status) return saved.current;
            return (await modifyAnimeToList(id, changes)) ? { ...saved.current, ...changes } : null;
        });
    };

    const remove = async () => {
        if (!isAuthenticated) return false;
        return enqueue(async () => ((await removeAnimeFromList(id)) ? EMPTY : null));
    };

    const handleAdd = async () => {
        if (!isAuthenticated) return;
        await enqueue(async () => {
            const added = await addAnimeToList(id);
            if (!added) return null;
            const startDate = localToday();
            const starts = added.status === "watching" && added.numEpisodes === 0 && !added.startDate;
            const dated = starts && (await modifyAnimeToList(id, { startDate }).catch(() => null));
            return { ...toEntry(added), ...(dated && { startDate }) };
        });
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
        if (entry.status) update({ numEpisodes: count });
        else setEntry({ ...entry, numEpisodes: count });
        setWatched(next);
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
            value={{ ...entry, isAuthenticated, watched, consecutive, loading: pending > 0, error, total, handleAdd, update, remove, toggleEpisode, toggleConsecutive }}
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
