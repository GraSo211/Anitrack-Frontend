import Link from "next/link";
import type { PageResult, StaffMember } from "@/types/anime/AnimeExtras";
import StaffCard from "@/components/anime/people/StaffCard";

interface Props {
    animeId: number;
    staff?: PageResult<StaffMember> | null;
}

export default function StaffPreview({ animeId, staff }: Props) {
    if (!staff || staff.items.length === 0) return null;

    return (
        <section>
            <div className="mb-4 flex items-baseline justify-between">
                <h2 className="text-xl font-bold text-text-primary">Staff</h2>
                {staff.hasNextPage && (
                    <Link href={`/anime/a-${animeId}/staff`} className="text-sm text-text-secondary hover:text-text-primary">
                        Ver todos →
                    </Link>
                )}
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {staff.items.map((m, i) => (
                    <StaffCard key={`${m.id}-${i}`} member={m} />
                ))}
            </div>
        </section>
    );
}
