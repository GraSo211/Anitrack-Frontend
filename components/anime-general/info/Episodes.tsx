import React from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";

interface Props {
    episodeNumber: number;
    watched: boolean;
    onToggle: () => void;
}

export default function Episodes({ episodeNumber, watched, onToggle }: Props) {
    return (
        <li className="border-b border-border-subtle w-full flex h-11 gap-2 items-center justify-between">
            <button
                onClick={onToggle}
                className="flex-1 h-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/50 rounded-md px-2"
                aria-label={watched ? `Marcar capítulo ${episodeNumber} como no visto` : `Marcar capítulo ${episodeNumber} como visto`}
            >
                <h4 className={`text-body-md w-full transition-colors duration-fast ${watched ? "text-text-tertiary" : "text-text-primary"}`}>
                    Capítulo {episodeNumber}
                </h4>
            </button>

            <button
                onClick={onToggle}
                aria-label={watched ? `Marcar capítulo ${episodeNumber} como no visto` : `Marcar capítulo ${episodeNumber} como visto`}
                className="flex h-9 w-9 items-center justify-center cursor-pointer rounded-md hover:bg-bg-tertiary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/50 transition-colors duration-fast"
            >
                {watched ? (
                    <FiEyeOff className="h-[18px] w-[18px] text-accent-ink" aria-hidden="true" />
                ) : (
                    <FiEye className="h-[18px] w-[18px] text-text-tertiary" aria-hidden="true" />
                )}
            </button>
        </li>
    );
}
