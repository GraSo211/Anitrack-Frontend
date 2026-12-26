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

const fetchSession = (): Promise<SessionResponse> =>
    fetch("/api/session", { cache: "no-store" }).then((response) => (response.ok ? response.json() : {}));

const requestRenewal = () =>
    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/auth/refresh`, { method: "POST", credentials: "include" })
        .then((response) => response.ok);

/** One tab renews at a time: a second one would send a token that was already replaced. */
const renewSession = async (): Promise<boolean> => {
    try {
        if (!navigator.locks) return await requestRenewal();
        return await navigator.locks.request("session-renew", async () => {
            const session = await fetchSession();
            return session.renew ? requestRenewal() : Boolean(session.authenticated);
        });
    } catch {
        return false;
    }
};

let inFlight: Promise<void> | null = null;

export const useSessionStore = create<SessionState>((set, get) => ({
    status: "loading",
    load: () => {
        if (get().status !== "loading") return Promise.resolve();
        inFlight ??= Promise.resolve()
            .then(fetchSession)
            .then(async ({ authenticated, renew }) => {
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
