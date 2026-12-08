import Link from "next/link";
import Image from "next/image";
import { FiPlay } from "react-icons/fi";
import buildTrailerUrl from "@/utils/buildTrailerUrl";

interface Props {
    trailer: {
        id?: number;
        site?: string;
        thumbnail?: string;
    };
    title?: string;
}

export default function TrailerSection({ trailer, title }: Props) {
    if (!trailer.thumbnail) return null;

    const url = buildTrailerUrl(trailer);
    if (!url) return null;

    return (
        <section>
            <h2 className="text-heading-md text-text-primary mb-3">Tráiler</h2>
            <Link
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Ver tráiler de ${title || "anime"}`}
                className="group relative block w-full max-w-xl aspect-video overflow-hidden rounded-xl border border-border-default bg-bg-tertiary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/60"
            >
                <Image
                    src={trailer.thumbnail}
                    alt={`Tráiler de ${title || "anime"}`}
                    fill
                    sizes="(max-width: 768px) 100vw, 576px"
                    className="object-cover"
                />
                <span className="absolute inset-0 flex items-center justify-center bg-overlay-dark/20 transition-colors duration-fast group-hover:bg-overlay-dark/35">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-overlay-dark/70 border border-surface-light/20 text-text-light">
                        <FiPlay className="h-5 w-5 translate-x-px" aria-hidden="true" />
                    </span>
                </span>
            </Link>
        </section>
    );
}
