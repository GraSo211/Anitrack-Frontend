import { create } from "zustand";

export type SessionStatus = "loading" | "authenticated" | "anonymous";

interface SessionState {
    status: SessionStatus;
    load: () => Promise<void>;
}

interface SessionResponse {
    authenticated?: boolean;
    renew?: boolean;
}

const renewSession = () =>
    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/auth/refresh`, { method: "POST", credentials: "include" })
        .then((response) => response.ok)
        .catch(() => false);

let inFlight: Promise<void> | null = null;

export const useSessionStore = create<SessionState>((set, get) => ({
    status: "loading",
    load: () => {
        if (get().status !== "loading") return Promise.resolve();
        inFlight ??= Promise.resolve()
            .then(() => fetch("/api/session", { cache: "no-store" }))
            .then((response) => (response.ok ? response.json() : { authenticated: false }))
            .then(async ({ authenticated, renew }: SessionResponse) => {
                const renewed = renew ? await renewSession() : false;
                set({ status: authenticated || renewed ? "authenticated" : "anonymous" });
            })
            .catch(() => set({ status: "anonymous" }))
            .finally(() => {
                inFlight = null;
            });
        return inFlight;
    },
}));
