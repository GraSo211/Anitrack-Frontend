import Image from "next/image";
import { clsx } from "clsx";
import { readableTextColor } from "@/utils/readableTextColor";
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
                {links.map((l, i) => {
                    const tone = readableTextColor(l.color);
                    return (
                        <li key={`${l.url}-${i}`}>
                            <a
                                href={l.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={tone ? { backgroundColor: l.color! } : undefined}
                                className={clsx(
                                    "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium hover:opacity-90",
                                    tone === "dark" && "text-black",
                                    tone === "light" && "text-white",
                                    !tone && "bg-bg-quaternary text-text-primary"
                                )}
                            >
                                {l.icon && <Image src={l.icon} alt="" width={16} height={16} className="rounded-sm" />}
                                <span>{l.site}</span>
                                {l.language && <span className="text-xs opacity-75">{l.language}</span>}
                                <span className="sr-only">(se abre en una pestaña nueva)</span>
                            </a>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
