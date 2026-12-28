"use client";

import { type ReactNode, type RefObject, useEffect, useRef, useState } from "react";
import { FiPause, FiPlay, FiVolume2 } from "react-icons/fi";
import Button from "@/components/general-components/Button";
import { mediaUrl } from "@/utils/games/games";

const VOLUME_KEY = "game-volume";
const DEFAULT_VOLUME = 0.6;

function savedVolume() {
    try {
        const saved = Number.parseFloat(localStorage.getItem(VOLUME_KEY) ?? "");
        return saved >= 0 && saved <= 1 ? saved : DEFAULT_VOLUME;
    } catch {
        return DEFAULT_VOLUME;
    }
}

/** El que está sonando: empezar otro lo detiene. */
let playing: HTMLMediaElement | null = null;

interface ClipPlayerProps {
    token: string;
    kind?: "audio" | "video" | "blurred";
    /** Qué mostrar además del aviso si no carga. */
    fallback?: ReactNode;
}

const formatTime = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

/** Reproductor de un opening. Usarlo con `key={token}`: uno nuevo corta el anterior. */
export default function ClipPlayer({ token, kind = "audio", fallback }: ClipPlayerProps) {
    const isVideo = kind !== "audio";
    const media = useRef<HTMLMediaElement>(null);
    // entero y en memoria: Safari exige pedidos por partes para reproducir desde una dirección
    const [source, setSource] = useState<string | null>(null);
    const [failed, setFailed] = useState(false);
    const [attempt, setAttempt] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [time, setTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(savedVolume);

    useEffect(() => {
        const request = new AbortController();
        const element = media.current;
        let url: string | null = null;
        (async () => {
            try {
                const response = await fetch(mediaUrl(token), { signal: request.signal });
                if (!response.ok) throw new Error(String(response.status));
                const blob = await response.blob();
                if (request.signal.aborted) return;
                url = URL.createObjectURL(blob);
                setSource(url);
            } catch {
                if (!request.signal.aborted) setFailed(true);
            }
        })();
        return () => {
            request.abort();
            element?.pause();
            if (playing === element) playing = null;
            if (url) URL.revokeObjectURL(url);
        };
    }, [token, attempt]);

    useEffect(() => {
        if (media.current) media.current.volume = volume;
    }, [volume]);

    const toggle = async () => {
        const element = media.current;
        if (!element) return;
        if (isPlaying) {
            element.pause();
            return;
        }
        if (playing !== element) playing?.pause();
        playing = element;
        try {
            await element.play();
        } catch {
            setIsPlaying(false);
        }
    };

    const events = {
        src: source ?? undefined,
        onPlay: () => setIsPlaying(true),
        onPause: () => setIsPlaying(false),
        onEnded: () => setIsPlaying(false),
        onTimeUpdate: (event: React.SyntheticEvent<HTMLMediaElement>) => setTime(event.currentTarget.currentTime),
        onDurationChange: (event: React.SyntheticEvent<HTMLMediaElement>) => {
            const { duration: total } = event.currentTarget;
            setDuration(Number.isFinite(total) ? total : 0);
        },
    };

    return (
        <div className="rounded-lg border border-border-default bg-bg-secondary p-4">
            {!isVideo ? (
                <audio ref={media as RefObject<HTMLAudioElement>} {...events} />
            ) : (
                !failed && (
                    <div className="relative mb-4 aspect-video overflow-hidden rounded-md bg-black">
                        <video
                            ref={media as RefObject<HTMLVideoElement>}
                            {...events}
                            playsInline
                            disablePictureInPicture
                            aria-label={kind === "blurred" ? "Video difuminado" : "Video"}
                            onClick={source ? toggle : undefined}
                            className={`size-full object-contain ${kind === "blurred" ? "blur-md" : ""}`}
                        />
                        {!source && <p className="absolute inset-0 grid place-items-center text-body-sm text-white">Cargando el video…</p>}
                    </div>
                )
            )}
            {failed ? (
                <div role="status" className="flex flex-wrap items-center gap-3 text-body-sm text-text-secondary">
                    {isVideo ? "No cargó el video" : "No cargó el audio"}
                    <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                            setFailed(false);
                            setAttempt((n) => n + 1);
                        }}
                    >
                        Reintentar
                    </Button>
                </div>
            ) : (
                <>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <Button
                            size="lg"
                            onClick={toggle}
                            disabled={!source}
                            leftIcon={isPlaying ? <FiPause aria-hidden="true" /> : <FiPlay aria-hidden="true" />}
                        >
                            {isPlaying ? "Pausar" : isVideo ? "Ver el video" : "Escuchar la canción"}
                        </Button>
                        <label className="flex items-center gap-2 text-text-secondary">
                            <FiVolume2 className="size-4 shrink-0" aria-hidden="true" />
                            <span className="sr-only">Volumen</span>
                            <input
                                type="range"
                                min={0}
                                max={1}
                                step={0.05}
                                value={volume}
                                onChange={(event) => {
                                    const next = event.target.valueAsNumber;
                                    setVolume(next);
                                    try {
                                        localStorage.setItem(VOLUME_KEY, String(next));
                                    } catch {
                                        // sin almacenamiento: vale solo para esta visita
                                    }
                                }}
                                className="w-28 accent-accent-primary"
                            />
                        </label>
                    </div>
                    <div className="mt-4 flex items-center gap-3 text-caption tabular-nums text-text-tertiary">
                        <input
                            type="range"
                            aria-label="Posición"
                            aria-valuetext={`${formatTime(time)} de ${formatTime(duration)}`}
                            min={0}
                            max={duration || 1}
                            step={0.1}
                            value={time}
                            disabled={!duration}
                            onChange={(event) => {
                                const next = event.target.valueAsNumber;
                                setTime(next);
                                if (media.current) media.current.currentTime = next;
                            }}
                            className="min-w-0 flex-1 accent-accent-primary"
                        />
                        <span aria-hidden="true">{formatTime(time)} / {formatTime(duration)}</span>
                    </div>
                </>
            )}
            {failed && fallback && <div className="mt-4">{fallback}</div>}
        </div>
    );
}
