import Link from "next/link";
import type { AnimeOption } from "@/types/games/Game";
import { formatPoints } from "@/utils/games/games";

/** Respuesta de una ronda, con enlace a la ficha del anime. */
export default function AnimeAnswer({ anime, points }: { anime: AnimeOption; points?: number }) {
    return (
        <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
                <Link href={`/anime/a-${anime.id}`} className="text-body-md font-medium text-text-primary underline-offset-4 hover:underline">
                    {anime.title}
                </Link>
                {anime.english && anime.english !== anime.title && <p className="text-body-sm text-text-secondary">{anime.english}</p>}
            </div>
            {points !== undefined && <span className="shrink-0 font-mono text-body-sm tabular-nums text-text-secondary">{formatPoints(points)}</span>}
        </div>
    );
}
