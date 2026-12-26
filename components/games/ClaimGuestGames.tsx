"use client";

import { useEffect } from "react";

/** Al volver de iniciar sesión: consultar los juegos pasa a la cuenta lo jugado como invitado. */
export default function ClaimGuestGames() {
    useEffect(() => {
        fetch("/api/games/today").catch(() => {});
    }, []);
    return null;
}
