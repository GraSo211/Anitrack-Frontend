import { clsx } from "clsx";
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
            <h2 className="text-xl font-bold text-text-primary mb-4">Rankings</h2>
            <ul className="flex flex-col gap-2">
                {items.map((r, i) => (
                    <li
                        key={i}
                        className={clsx(
                            "rounded-lg border px-3 py-2 text-sm font-medium",
                            r.type === "RATED"
                                ? "border-status-warning/40 bg-status-warning-subtle text-status-warning"
                                : "border-accent-primary/40 bg-accent-primary-subtle text-accent-primary"
                        )}
                    >
                        {rankingLabel(r)}
                    </li>
                ))}
            </ul>
        </section>
    );
}
