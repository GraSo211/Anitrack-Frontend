import { FiStar, FiTrendingUp } from "react-icons/fi";
import type { AnimeRanking } from "@/types/anime/AnimeExtras";
import { selectRankings, rankingLabel } from "@/utils/rankings";

interface Props {
    rankings?: AnimeRanking[] | null;
}

export default function RankingBadges({ rankings }: Props) {
    const items = selectRankings(rankings);
    if (items.length === 0) return null;

    return (
        <section>
            <h2 className="text-heading-md text-text-primary mb-3">Rankings</h2>
            <ul className="flex flex-col gap-1">
                {items.map((r, i) => {
                    const Icon = r.type === "RATED" ? FiStar : FiTrendingUp;
                    return (
                        <li key={i} className="flex h-8 items-center gap-3 text-body-sm text-text-secondary">
                            <Icon className="h-4 w-4 shrink-0 text-text-tertiary" aria-hidden="true" />
                            <span className="w-10 shrink-0 font-mono text-text-primary tabular-nums">#{r.rank}</span>
                            <span className="min-w-0 truncate">{rankingLabel(r).replace(/^#\d+\s/, "")}</span>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
