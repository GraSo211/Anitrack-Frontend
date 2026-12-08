import Link from "next/link";
import Image from "next/image";

interface Props {
    relations?: {
        items: {
            relatedMediaId: number;
            relatedTitle: string;
            relatedImage: string;
        }[];
    };
}

export default function RelatedAnime({ relations }: Props) {
    if (!relations || relations.items.length === 0) return null;

    const items = relations.items.slice(0, 6);

    return (
        <section>
            <h2 className="text-heading-md text-text-primary mb-3">Relacionados</h2>

            <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-3 gap-3">
                {items.map((anime) => (
                    <Link
                        key={anime.relatedMediaId}
                        href={`/anime/a-${anime.relatedMediaId}`}
                        className="group flex flex-col gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/60"
                    >
                        <div className="relative aspect-2/3 overflow-hidden rounded-lg border border-border-default bg-bg-tertiary transition-colors duration-fast group-hover:border-border-strong">
                            <Image
                                src={anime.relatedImage}
                                alt={anime.relatedTitle}
                                fill
                                sizes="(max-width: 1024px) 25vw, 100px"
                                className="object-cover"
                            />
                        </div>

                        <p className="text-caption text-text-secondary leading-4 line-clamp-2 group-hover:text-text-primary transition-colors duration-fast">
                            {anime.relatedTitle}
                        </p>
                    </Link>
                ))}
            </div>
        </section>
    );
}
