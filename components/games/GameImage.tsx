"use client";

import { useState } from "react";
import { clsx } from "clsx";
import { mediaUrl } from "@/utils/games/games";

interface GameImageProps {
    token: string;
    alt: string;
    className?: string;
}

/** Imagen de un reto, con reintento manual si no carga. */
export default function GameImage({ token, alt, className }: GameImageProps) {
    const [attempt, setAttempt] = useState(0);
    const [failed, setFailed] = useState(false);

    if (failed) {
        return (
            <div className={clsx("flex flex-col items-center justify-center gap-2 p-3 text-center text-caption text-text-secondary", className)}>
                No cargó la imagen
                <button
                    type="button"
                    className="font-medium text-accent-ink underline underline-offset-4"
                    onClick={() => {
                        setFailed(false);
                        setAttempt((n) => n + 1);
                    }}
                >
                    Reintentar
                </button>
            </div>
        );
    }
    return (
        // next/image no aporta: el archivo sale tal cual de nuestra API, en un solo tamaño
        // eslint-disable-next-line @next/next/no-img-element
        <img
            src={`${mediaUrl(token)}${attempt ? `?r=${attempt}` : ""}`}
            alt={alt}
            draggable={false}
            onError={() => setFailed(true)}
            className={clsx("object-cover", className)}
        />
    );
}
