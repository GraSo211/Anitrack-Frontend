import { Suspense } from "react";
import type { Metadata } from "next";
import BestAnimeSeason from "@/components/anime-general/BestAnimeSeason";
import AiringAnimeTable from "@/components/anime-general/table/AiringAnimeTable";
import AnimeCategories from "@/components/general-components/AnimeCategories";
import HeroSection from "@/components/general-components/HeroSection";
import Skeleton from "@/components/general-components/Skeleton";
import RecapBanner from "@/components/recap/RecapBanner";
import HomeRecommendations from "@/components/recommendations/HomeRecommendations";
import SimilarAnimeSearch from "@/components/recommendations/SimilarAnimeSearch";
import JsonLd from "@/components/seo/JsonLd";
import { websiteJsonLd } from "@/utils/jsonLd";
import { getSiteUrl } from "@/utils/siteUrl";
import { openGraph } from "@/utils/openGraph";

const TITLE = "Anitrack - Tu rastreador de anime";
const DESCRIPTION = "Llevá el control de los animes que ves, descubrí los estrenos de la temporada y organizá tus pendientes en un solo lugar.";

export const metadata: Metadata = {
    title: { absolute: TITLE },
    description: DESCRIPTION,
    alternates: { canonical: "/" },
    openGraph: openGraph({ url: "/", title: TITLE, description: DESCRIPTION }),
};

function HeroSkeleton() {
    return (
        <div className="w-full min-h-[calc(100dvh-var(--header-height)-160px)] flex items-center">
            <div className="container flex flex-col gap-4">
                <Skeleton className="h-14 w-full max-w-xl" />
                <Skeleton className="h-14 w-full max-w-md" />
                <Skeleton className="h-16 w-full max-w-lg mt-2" />
                <div className="flex gap-3 mt-6">
                    <Skeleton className="h-12 w-40 rounded-lg" />
                    <Skeleton className="h-12 w-32 rounded-lg" />
                </div>
            </div>
        </div>
    );
}

function SectionSkeleton({ lines = 1 }: { lines?: number }) {
    return (
        <div className="container flex flex-col gap-3">
            <Skeleton className="h-8 w-64" />
            {lines > 1 && <Skeleton className="h-4 w-96 max-w-full" />}
            <Skeleton className="h-48 w-full rounded-2xl mt-3" />
        </div>
    );
}

export default async function Home() {
    return (
        <div className="flex flex-col gap-16 lg:gap-24 pb-24">
            <JsonLd data={websiteJsonLd(getSiteUrl())} />
            <section className="w-full">
                <Suspense fallback={<HeroSkeleton />}>
                    <HeroSection />
                </Suspense>
            </section>

            <section className="w-full empty:hidden">
                <RecapBanner />
            </section>

            <section id="animes-en-emision" className="w-full scroll-mt-[calc(var(--header-height)+24px)]">
                <Suspense fallback={<SectionSkeleton lines={2} />}>
                    <AiringAnimeTable />
                </Suspense>
            </section>

            <section className="w-full min-w-0 empty:hidden">
                <HomeRecommendations />
            </section>

            <section id="animes-similares" className="w-full min-w-0 scroll-mt-[calc(var(--header-height)+24px)]">
                <SimilarAnimeSearch />
            </section>

            <section className="w-full">
                <Suspense fallback={<SectionSkeleton />}>
                    <BestAnimeSeason />
                </Suspense>
            </section>

            <section className="w-full">
                <Suspense fallback={<SectionSkeleton />}>
                    <AnimeCategories />
                </Suspense>
            </section>
        </div>
    );
}
