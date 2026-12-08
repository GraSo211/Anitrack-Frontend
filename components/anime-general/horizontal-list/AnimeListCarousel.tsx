"use client";
import React, { useEffect, useState } from "react";
import AnimeCard from "@/components/anime-general/horizontal-list/AnimeCard";
import { AnimeCard as AnimeCardType } from "@/types/anime/Anime";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import "swiper/css";
import "swiper/css/autoplay";
import "swiper/css/navigation";
import { Autoplay, Navigation } from "swiper/modules";
import { FiPause, FiPlay } from "react-icons/fi";

interface Props {
    animes: AnimeCardType[],
    title: string,
}
export default function AnimeListCarousel({ animes, title }: Props) {
    const [swiperInstance, setSwiperInstance] = useState<SwiperType | null>(null);
    const [isAutoplaying, setIsAutoplaying] = useState(true);
    const [reducedMotion, setReducedMotion] = useState(false);

    useEffect(() => {
        const media = window.matchMedia("(prefers-reduced-motion: reduce)");
        setReducedMotion(media.matches);
        setIsAutoplaying(!media.matches);

        const handler = (event: MediaQueryListEvent) => {
            setReducedMotion(event.matches);
            setIsAutoplaying(!event.matches);
        };

        media.addEventListener("change", handler);
        return () => media.removeEventListener("change", handler);
    }, []);

    useEffect(() => {
        if (!swiperInstance || !swiperInstance.autoplay) return;

        if (isAutoplaying && !reducedMotion) {
            swiperInstance.autoplay.start();
        } else {
            swiperInstance.autoplay.stop();
        }
    }, [isAutoplaying, reducedMotion, swiperInstance]);

    const toggleAutoplay = () => {
        setIsAutoplaying((prev) => !prev);
    };

    return (
        <div className="max-w-full min-w-0">
            <div className="flex items-center justify-between gap-4 mb-4">
                <h2 className="text-heading-md text-text-primary">{title}</h2>
            {!reducedMotion && (
                <button
                    type="button"
                    onClick={toggleAutoplay}
                    aria-pressed={isAutoplaying && !reducedMotion}
                    aria-label={isAutoplaying && !reducedMotion ? "Pausar carrusel" : "Reanudar carrusel"}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-text-tertiary hover:text-text-primary hover:bg-bg-tertiary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/60 transition-colors duration-fast"
                >
                    {isAutoplaying && !reducedMotion ? <FiPause className="w-4 h-4" aria-hidden="true" /> : <FiPlay className="w-4 h-4" aria-hidden="true" />}
                </button>
            )}
            </div>
            <Swiper
                className="anime-carousel"
                onSwiper={setSwiperInstance}
                modules={[Autoplay, Navigation]}
                slidesPerView={2}
                spaceBetween={12}
                loop
                autoplay={reducedMotion ? false : { pauseOnMouseEnter: true }}
                navigation
                breakpoints={{
                    520: { slidesPerView: 3, spaceBetween: 8 },
                    768: { slidesPerView: 4, spaceBetween: 12 },
                    1024: { slidesPerView: 4, spaceBetween: 12 },
                    1280: { slidesPerView: 5, spaceBetween: 12 },
                    1536: { slidesPerView: 6, spaceBetween: 12 },
                }}
            >
                {animes.map((anime: AnimeCardType) => (
                    <SwiperSlide key={anime.id}>
                        <AnimeCard anime={anime} className="w-full lg:w-full" />
                    </SwiperSlide>
                ))}
            </Swiper>
        </div>
    );
}
