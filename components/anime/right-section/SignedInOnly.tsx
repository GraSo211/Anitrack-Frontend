"use client";

import type { ReactNode } from "react";
import { useAnimeStatus } from "./AnimeStatusContext";

/** Renders its children only for a signed-in user (known on the client after hydration). */
export default function SignedInOnly({ children }: { children: ReactNode }) {
    const { isAuthenticated } = useAnimeStatus();
    return isAuthenticated ? <>{children}</> : null;
}
