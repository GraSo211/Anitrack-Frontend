"use client";

import Image from "next/image";
import Link from "next/link";
import { FiStar } from "react-icons/fi";

export default function ProfileAnimeCard({
  anime,
  note,
}: {
  note?: string;
  anime: {
    id: number;
    title: string;
    cover: string;
    score: number;
  };
}) {
  return (
    <Link
      href={`/anime/m-${anime.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border-default bg-bg-tertiary transition-colors duration-fast hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/60"
    >
      <div className="relative aspect-[2/3]">
        <Image
          src={anime.cover}
          alt={`Portada de ${anime.title}`}
          fill
          sizes="(max-width: 640px) 33vw, 120px"
          className="object-cover"
        />
        {anime.score > 0 && (
          <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded bg-overlay-dark/75 px-1.5 py-0.5 font-mono text-caption leading-4 text-text-light tabular-nums">
            <FiStar className="h-3 w-3" aria-hidden="true" />
            {anime.score}
          </span>
        )}
      </div>
      <div className="p-2">
        <h3 className="text-caption font-medium leading-4 text-text-primary line-clamp-2">
          {anime.title}
        </h3>
        {note && <p className="mt-1 font-mono text-caption text-text-tertiary tabular-nums">{note}</p>}
      </div>
    </Link>
  );
}
