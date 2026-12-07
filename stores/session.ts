import { create } from "zustand";

export type SessionStatus = "loading" | "authenticated" | "anonymous";

interface SessionState {
    status: SessionStatus;
    load: () => Promise<void>;
}

let inFlight: Promise<void> | null = null;

export const useSessionStore = create<SessionState>((set, get) => ({
    status: "loading",
    load: () => {
        if (get().status !== "loading") return Promise.resolve();
        inFlight ??= Promise.resolve()
            .then(() => fetch("/api/session", { cache: "no-store" }))
            .then((response) => (response.ok ? response.json() : { authenticated: false }))
            .then((data: { authenticated?: boolean }) =>
                set({ status: data.authenticated ? "authenticated" : "anonymous" })
            )
            .catch(() => set({ status: "anonymous" }))
            .finally(() => {
                inFlight = null;
            });
        return inFlight;
    },
}));
