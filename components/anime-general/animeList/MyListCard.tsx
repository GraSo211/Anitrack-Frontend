import Image from "next/image";
import Link from "next/link";
import { FiStar } from "react-icons/fi";
import type { EnrichedAnimeItem } from "@/actions/anime-list/getAnimeListEnriched";
import PlusOneButton from "@/components/anime-general/animeList/PlusOneButton";
import { LIST_STATUS_LABELS } from "@/components/anime-general/animeList/listStatus";

interface Props {
  anime: EnrichedAnimeItem;
  onChange: (id: number, changes: Partial<EnrichedAnimeItem>) => void;
}

export default function MyListCard({ anime, onChange }: Props) {
  const watched = anime.episodesWatched ?? 0;
  const total = anime.episodes ?? null;
  const progress = total ? Math.min(100, Math.round((watched / total) * 100)) : null;
  const isComplete = anime.status === "completed" || (total != null && watched >= total);
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-border-default bg-bg-secondary transition-colors duration-fast hover:border-border-strong">
      <Link
        href={`/anime/m-${anime.id}`}
        className="group flex flex-1 flex-col rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent-primary/60"
      >
        <div className="relative aspect-[2/3] w-full bg-bg-tertiary">
          <Image
            src={anime.mainPicture.large}
            alt={anime.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1280px) 25vw, 16vw"
            className="object-cover"
          />
          {progress !== null && (
            <div className="absolute inset-x-0 bottom-0 h-1 bg-overlay-dark/60" aria-hidden="true">
              <div
                className={`h-full origin-left ${isComplete ? "bg-surface-light/70" : "bg-accent-primary"}`}
                style={{ transform: `scaleX(${progress / 100})` }}
              />
            </div>
          )}
        </div>

        <div className="flex flex-col gap-1 p-3">
          <h2 className="line-clamp-2 text-body-sm font-medium leading-5 text-text-primary" title={anime.title}>
            {anime.title}
          </h2>
          <p className="font-mono text-caption text-text-secondary tabular-nums">
            {total ? `${pad(watched)} / ${pad(total)} ep` : `${pad(watched)} ep`}
          </p>
          <p className="flex items-center gap-2 text-caption text-text-tertiary">
            <span>{LIST_STATUS_LABELS[anime.status] ?? anime.status}</span>
            {anime.score > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <FiStar className="h-3 w-3" aria-hidden="true" />
                  {anime.score}
                </span>
              </>
            )}
          </p>
        </div>
      </Link>
      <PlusOneButton anime={anime} onChange={onChange} />
    </div>
  );
}
