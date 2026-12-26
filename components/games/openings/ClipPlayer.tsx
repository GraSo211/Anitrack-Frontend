"use client";

import { useEffect, useRef, useState } from "react";
import { FiPlay, FiSquare, FiVolume2 } from "react-icons/fi";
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
let playing: HTMLAudioElement | null = null;

interface ClipPlayerProps {
    token: string;
    seconds: number;
}

/** Reproductor de un fragmento. Usarlo con `key={token}`: un fragmento nuevo corta el anterior. */
export default function ClipPlayer({ token, seconds }: ClipPlayerProps) {
    const audio = useRef<HTMLAudioElement>(null);
    // entero y en memoria: Safari exige pedidos por partes para reproducir desde una dirección
    const [source, setSource] = useState<string | null>(null);
    const [failed, setFailed] = useState(false);
    const [attempt, setAttempt] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const [volume, setVolume] = useState(savedVolume);

    useEffect(() => {
        const request = new AbortController();
        const element = audio.current;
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
        if (audio.current) audio.current.volume = volume;
    }, [volume]);

    const toggle = async () => {
        const element = audio.current;
        if (!element) return;
        if (isPlaying) {
            element.pause();
            return;
        }
        if (playing !== element) playing?.pause();
        playing = element;
        element.currentTime = 0;
        try {
            await element.play();
        } catch {
            setIsPlaying(false);
        }
    };

    return (
        <div className="rounded-lg border border-border-default bg-bg-secondary p-4">
            <audio
                ref={audio}
                src={source ?? undefined}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={() => setIsPlaying(false)}
                onTimeUpdate={(event) => setProgress(event.currentTarget.currentTime / seconds)}
            />
            {failed ? (
                <div className="flex flex-wrap items-center gap-3 text-body-sm text-text-secondary">
                    No cargó el audio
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
                            leftIcon={isPlaying ? <FiSquare aria-hidden="true" /> : <FiPlay aria-hidden="true" />}
                        >
                            {isPlaying ? "Detener" : `Escuchar ${seconds} segundos`}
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
                    <div aria-hidden="true" className="mt-4 h-1.5 overflow-hidden rounded-full bg-bg-quaternary">
                        <div className="h-full origin-left bg-accent-primary" style={{ transform: `scaleX(${Math.min(progress, 1)})` }} />
                    </div>
                </>
            )}
        </div>
    );
}
