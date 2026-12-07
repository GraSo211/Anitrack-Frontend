import type { StaffMember } from "@/types/anime/AnimeExtras";
import PersonImage from "@/components/anime/people/PersonImage";

interface Props {
    member: StaffMember;
}

export default function StaffCard({ member }: Props) {
    return (
        <div className="flex items-center gap-3 overflow-hidden rounded-lg border border-border-default bg-bg-secondary p-2">
            <PersonImage src={member.image} className="h-20 w-14" />
            <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-text-primary" title={member.name}>{member.name}</p>
                <p className="text-xs text-text-secondary">{member.roles.join(", ")}</p>
            </div>
        </div>
    );
}
