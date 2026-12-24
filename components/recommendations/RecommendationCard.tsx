import Link from "next/link";
import { FiStar } from "react-icons/fi";
import CoverImageWithFallback from "@/components/general-components/CoverImageWithFallback";
import type { Recommendation } from "@/types/anime/Recommendation";

interface Props extends Recommendation {
  headingLevel?: "h2" | "h3" | "h4";
  /** Cover `sizes`; the default matches the /recomendaciones grid. */
  sizes?: string;
}

const GRID_SIZES = "(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, (max-width: 1400px) 20vw, 260px";

export default function RecommendationCard({ anime, becauseOf, headingLevel: Heading = "h2", sizes = GRID_SIZES }: Props) {
  const title = anime.title?.english || anime.title?.romaji || "Sin título";
  const cover =
    anime.coverImage?.extraLarge ||
    anime.coverImage?.large ||
    anime.coverImage?.medium ||
    "/coverImagePlaceholder.png";

  return (
    <Link
      href={`/anime/a-${anime.id}`}
      className="group relative flex min-w-0 flex-col overflow-hidden rounded-xl border border-border-default bg-bg-secondary transition-colors duration-fast hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/60"
    >
      <div className="relative aspect-[2/3] w-full bg-bg-tertiary">
        <CoverImageWithFallback
          src={cover}
          alt={`Portada de ${title}`}
          fill
          sizes={sizes}
          className="object-cover"
        />
      </div>

      <div className="flex flex-col gap-1 p-3">
        <Heading className="line-clamp-2 text-body-sm font-medium leading-5 text-text-primary group-hover:text-accent-ink" title={title}>
          {title}
        </Heading>
        {!!anime.averageScore && (
          <p className="inline-flex items-center gap-1 text-caption text-text-secondary tabular-nums">
            <FiStar className="h-3 w-3" aria-hidden="true" />
            <span className="sr-only">Puntuación media: </span>
            {anime.averageScore}%
          </p>
        )}
        {becauseOf.length > 0 && (
          <p className="line-clamp-3 text-caption text-text-tertiary" title={becauseOf.join(" y ")}>
            {becauseOf.length === 1 ? "Porque te gustó " : "Porque te gustaron "}
            {becauseOf.join(" y ")}
          </p>
        )}
      </div>
    </Link>
  );
}
