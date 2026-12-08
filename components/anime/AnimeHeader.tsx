import { FiStar, FiUsers } from "react-icons/fi";
import AnimeStatus from "@/components/anime-general/info/AnimeStatus";
import Genres from "@/components/anime-general/info/Genres";

interface Props {
    title?: string;
    synonyms?: string[];
    averageScore?: number;
    popularity?: number;
    status?: string;
    genres?: string[];
}

const VISIBLE_SYNONYMS = 2;

export default function AnimeHeader({ title, synonyms, averageScore, popularity, status, genres }: Props) {
    const extraSynonyms = synonyms ? synonyms.length - VISIBLE_SYNONYMS : 0;

    return (
        <div>
            <h1
                className="text-[32px] leading-[1.1] lg:text-[40px] font-medium tracking-[-0.02em] text-text-primary line-clamp-2 text-balance"
                title={title ?? ""}
            >
                {title ?? "Título desconocido"}
            </h1>

            {synonyms && synonyms.length > 0 && (
                <p className="mt-2 text-body-sm text-text-tertiary line-clamp-1" title={synonyms.join(", ")}>
                    {synonyms.slice(0, VISIBLE_SYNONYMS).join(" · ")}
                    {extraSynonyms > 0 && <span className="text-text-muted">{` · +${extraSynonyms} más`}</span>}
                </p>
            )}

            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 items-center text-body-sm text-text-secondary tabular-nums">
                {averageScore ? (
                    <span className="inline-flex gap-2 items-center">
                        <FiStar className="w-4 h-4 text-text-tertiary" aria-hidden="true" /> {averageScore}%
                    </span>
                ) : null}
                {popularity ? (
                    <span className="inline-flex gap-2 items-center">
                        <FiUsers className="w-4 h-4 text-text-tertiary" aria-hidden="true" /> {popularity.toLocaleString("es")} en listas
                    </span>
                ) : null}
                {status ? <AnimeStatus status={status} size="sm" /> : null}
            </div>

            {genres && <Genres genres={genres} />}
        </div>
    );
}
