import { Anime } from "@/types/anime/Anime";
import type { Metadata } from "next";
import { cache } from "react";
import { getAnimeByAnyId } from "@/actions/anime/getAnimeByAnyId";
import { notFound, permanentRedirect } from "next/navigation";
import JsonLd from "@/components/seo/JsonLd";
import { animeJsonLd, plainText } from "@/utils/jsonLd";
import { getSiteUrl } from "@/utils/siteUrl";
import { openGraph } from "@/utils/openGraph";
import Hero from "@/components/anime/Hero";
import CoverImage from "@/components/anime/CoverImage";
import AnimeHeader from "@/components/anime/AnimeHeader";
import MetadataCard from "@/components/anime/MetadataCard";
import RelatedAnime from "@/components/anime/RelatedAnime";
import DescriptionSection from "@/components/anime/DescriptionSection";
import TrailerSection from "@/components/anime/TrailerSection";
import { AnimeStatusProvider } from "@/components/anime/right-section/AnimeStatusContext";
import AnimeStatusControls from "@/components/anime/right-section/AnimeStatusControls";
import EpisodesPanel from "@/components/anime/right-section/EpisodesPanel";
import SignedInOnly from "@/components/anime/right-section/SignedInOnly";
import StreamingLinks from "@/components/anime/StreamingLinks";
import RankingBadges from "@/components/anime/RankingBadges";
import TagList from "@/components/anime/TagList";
import CharactersPreview from "@/components/anime/people/CharactersPreview";
import StaffPreview from "@/components/anime/people/StaffPreview";
import { canonicalAnimePath } from "@/utils/animeCanonical";
import { isTranslationPending } from "@/utils/translationPending";

interface Props {
    params: Promise<{ id: string }>;
}

const getAnime = cache(getAnimeByAnyId);

// No anime is prerendered at build time; each one is rendered on its first visit and then
// served from cache (ISR, following the revalidate of the anime fetch).
export function generateStaticParams() {
    return [];
}

/** "Romaji (English)" when both exist and differ, so searches by either title match. */
function seoTitle(anime: Anime) {
    const romaji = anime.title?.romaji;
    const english = anime.title?.english;
    if (romaji && english && romaji.toLowerCase() !== english.toLowerCase()) {
        return `${romaji} (${english})`;
    }
    return romaji || english || "Anime";
}

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
    const { id } = await params;
    const anime = await getAnime(id);

    if (!anime) {
        notFound();
    }

    const title = seoTitle(anime);
    const plain = plainText(anime.description);
    const description = plain
        ? plain.length > 160
            ? `${plain.slice(0, 157).trimEnd()}...`
            : plain
        : `Información, episodios y estado de ${title} en Anitrack.`;
    const image = anime.bannerImage || anime.coverImage?.extraLarge || anime.coverImage?.large;
    const images = image ? [{ url: image, alt: title }] : undefined;
    const canonical = canonicalAnimePath(anime, id);

    return {
        title,
        description,
        alternates: { canonical },
        openGraph: openGraph({ title, description, url: canonical, images }),
        twitter: { card: "summary_large_image", title, description, images },
    };
}

export default async function page({ params }: Props) {
    const { id } = await params;
    const anime: Anime | null = await getAnime(id);

    if (!anime) {
        notFound();
    }

    const canonical = canonicalAnimePath(anime, id);
    if (canonical !== `/anime/${id}`) {
        permanentRedirect(canonical);
    }

    const nextEpisode = anime.nextAiringEpisode?.episode;
    const title = anime.title?.romaji || anime.title?.english;

    return (
        <div className="min-h-screen relative flow-root bg-bg-primary">
            <JsonLd data={animeJsonLd(anime, `${getSiteUrl()}${canonical}`)} />
            <Hero
                bannerImage={anime.bannerImage}
                colorBg={anime.coverImage?.color}
                title={title}
            />

            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="anime-detail-card mt-48 lg:mt-56 flex flex-col lg:flex-row gap-4 lg:gap-8 bg-bg-secondary border border-border-default rounded-2xl shadow-2xl p-6">
                    <div className="contents lg:flex lg:flex-col lg:w-80 lg:shrink-0 gap-4">
                        <div className="order-1 lg:order-none flex justify-center lg:justify-start">
                            {anime.coverImage?.extraLarge && (
                                <CoverImage
                                    src={anime.coverImage.extraLarge}
                                    alt={title || "Desconocido"}
                                    className="w-72 lg:w-full"
                                    sizes="(max-width: 1024px) 300px, 320px"
                                    viewTransitionName={`anime-cover-${anime.id}`}
                                />
                            )}
                        </div>

                        <div className="order-4 lg:order-none empty:hidden">
                            <StreamingLinks links={anime.streamingLinks} />
                        </div>

                        <div className="order-5 lg:order-none empty:hidden">
                            <RankingBadges rankings={anime.rankings} />
                        </div>

                        <div className="order-11 lg:order-none">
                            <MetadataCard
                                season={anime.season}
                                seasonYear={anime.seasonYear}
                                countryOfOrigin={anime.countryOfOrigin}
                                isAdult={anime.isAdult}
                                studio={anime.studio}
                                source={anime.source}
                                episodes={anime.episodes}
                                duration={anime.duration}
                                startDate={anime.startDate}
                                endDate={anime.endDate}
                                nextAiringEpisode={anime.nextAiringEpisode}
                            />
                        </div>

                        <div className="order-12 lg:order-none empty:hidden">
                            <TagList tags={anime.tags} />
                        </div>

                        {anime.relations && (
                            <div className="order-13 lg:order-none">
                                <RelatedAnime relations={anime.relations} />
                            </div>
                        )}
                    </div>

                    <div className="contents lg:flex lg:flex-col lg:flex-1 lg:min-w-0 gap-4">
                        <div className="order-2 lg:order-none min-w-0">
                            <AnimeHeader
                                title={title}
                                synonyms={anime.synonyms}
                                averageScore={anime.averageScore}
                                popularity={anime.popularity}
                                status={anime.status}
                                genres={anime.genres}
                            />
                        </div>

                        <AnimeStatusProvider
                            id={anime.malId}
                            episodes={anime.episodes}
                            nextEpisode={nextEpisode}
                        >
                            <div className="contents">
                                <SignedInOnly>
                                    <div className="order-3 lg:order-none min-w-0">
                                        <AnimeStatusControls />
                                    </div>
                                </SignedInOnly>

                                {anime.description && (
                                    <div className="order-6 lg:order-none min-w-0">
                                        <DescriptionSection
                                            description={anime.description}
                                            original={anime.descriptionTranslated ? anime.descriptionOriginal : undefined}
                                            translationPending={
                                                isTranslationPending(anime)
                                                    ? { anilistId: anime.id, malId: anime.malId }
                                                    : undefined
                                            }
                                        />
                                    </div>
                                )}

                                <div className="order-7 lg:order-none min-w-0 empty:hidden">
                                    <CharactersPreview animeId={anime.id} characters={anime.characters} />
                                </div>

                                {anime.trailer?.thumbnail && (
                                    <div className="order-8 lg:order-none min-w-0">
                                        <TrailerSection trailer={anime.trailer} title={title} />
                                    </div>
                                )}

                                <SignedInOnly>
                                    <div className="order-9 lg:order-none min-w-0">
                                        <EpisodesPanel />
                                    </div>
                                </SignedInOnly>

                                <div className="order-10 lg:order-none min-w-0 empty:hidden">
                                    <StaffPreview animeId={anime.id} staff={anime.staff} />
                                </div>
                            </div>
                        </AnimeStatusProvider>
                    </div>
                </div>
            </div>
        </div>
    );
}
