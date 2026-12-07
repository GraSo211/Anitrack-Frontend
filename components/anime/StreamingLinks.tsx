import Image from "next/image";
import type { StreamingLink } from "@/types/anime/AnimeExtras";

interface Props {
    links?: StreamingLink[] | null;
}

export default function StreamingLinks({ links }: Props) {
    if (!links || links.length === 0) return null;

    return (
        <section>
            <h2 className="text-xl font-bold text-text-primary mb-4">Dónde verlo</h2>
            <ul className="flex flex-wrap gap-2">
                {links.map((l) => (
                    <li key={`${l.site}-${l.url}`}>
                        <a
                            href={l.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={l.color ? { backgroundColor: l.color } : undefined}
                            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium text-white hover:opacity-90 ${l.color ? "" : "bg-bg-quaternary text-text-primary"}`}
                        >
                            {l.icon && <Image src={l.icon} alt="" width={16} height={16} className="rounded-sm" />}
                            <span>{l.site}</span>
                            {l.language && <span className="text-xs opacity-75">{l.language}</span>}
                        </a>
                    </li>
                ))}
            </ul>
        </section>
    );
}
