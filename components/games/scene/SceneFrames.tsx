"use client";

import { useState } from "react";
import { clsx } from "clsx";
import GameImage from "@/components/games/GameImage";

/** Captura grande y miniaturas para volver a las anteriores. Se monta de nuevo en cada nivel. */
export default function SceneFrames({ frames }: { frames: string[] }) {
    const [selected, setSelected] = useState(frames.length - 1);
    return (
        <div>
            <GameImage key={frames[selected]} token={frames[selected]} alt={`Captura ${selected + 1}`} className="aspect-video w-full rounded-lg bg-bg-tertiary" />
            {frames.length > 1 && (
                <div className="mt-3 grid grid-cols-4 gap-3">
                    {frames.map((frame, index) => (
                        <button
                            key={frame}
                            type="button"
                            aria-label={`Ver captura ${index + 1}`}
                            aria-pressed={index === selected}
                            onClick={() => setSelected(index)}
                            className={clsx(
                                "overflow-hidden rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary",
                                index === selected ? "ring-2 ring-text-primary" : "opacity-70 hover:opacity-100"
                            )}
                        >
                            <GameImage token={frame} alt="" className="aspect-video w-full" />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
