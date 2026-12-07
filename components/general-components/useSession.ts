"use client";

import { useEffect } from "react";
import { useSessionStore, type SessionStatus } from "@/stores/session";

/**
 * Session status, fetched once per page load. Pass `enabled: false` when the caller
 * already knows the answer (e.g. a test or a server-provided prop) to skip the request.
 */
export function useSession(enabled = true): SessionStatus {
    const status = useSessionStore((state) => state.status);
    const load = useSessionStore((state) => state.load);

    useEffect(() => {
        if (enabled) load();
    }, [enabled, load]);

    return status;
}
