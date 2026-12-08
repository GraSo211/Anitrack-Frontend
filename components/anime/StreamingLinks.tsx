import Image from "next/image";
import { clsx } from "clsx";
import { FiExternalLink } from "react-icons/fi";
import { readableTextColor } from "@/utils/readableTextColor";
import type { StreamingLink } from "@/types/anime/AnimeExtras";

interface Props {
    links?: StreamingLink[] | null;
}

export default function StreamingLinks({ links }: Props) {
    if (!links || links.length === 0) return null;

    return (
        <section>
            <h2 className="text-heading-md text-text-primary mb-3">Dónde verlo</h2>
            <ul className="flex flex-col gap-1">
                {links.map((l, i) => {
                    const tone = readableTextColor(l.color);
                    return (
                        <li key={`${l.url}-${i}`}>
                            <a
                                href={l.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group flex h-10 items-center gap-3 rounded-lg px-2 -mx-2 text-body-sm text-text-primary hover:bg-bg-tertiary transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/60"
                            >
                                <span
                                    data-brand-tile
                                    style={tone ? { backgroundColor: l.color! } : undefined}
                                    className={clsx(
                                        "flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-caption font-medium",
                                        tone === "dark" && "text-black",
                                        tone === "light" && "text-white",
                                        !tone && "bg-bg-quaternary text-text-primary"
                                    )}
                                    aria-hidden="true"
                                >
                                    {l.icon ? (
                                        <Image src={l.icon} alt="" width={14} height={14} />
                                    ) : (
                                        l.site.charAt(0)
                                    )}
                                </span>
                                <span className="min-w-0 flex-1 truncate">{l.site}</span>
                                {l.language && <span className="font-mono text-caption text-text-tertiary">{l.language}</span>}
                                <FiExternalLink className="h-4 w-4 shrink-0 text-text-tertiary group-hover:text-text-secondary transition-colors duration-fast" aria-hidden="true" />
                                <span className="sr-only">(se abre en una pestaña nueva)</span>
                            </a>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
