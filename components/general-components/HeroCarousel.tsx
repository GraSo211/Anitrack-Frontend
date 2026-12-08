"use client";
import { useSession } from "./useSession";

import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade, Pagination } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import { FiPause, FiPlay } from "react-icons/fi";
import { clsx } from "clsx";
import "swiper/css";
import "swiper/css/autoplay";
import "swiper/css/effect-fade";
import "swiper/css/pagination";

interface Props {
    images: string[];
    isAuthenticated?: boolean;
}

export default function HeroCarousel({ images, isAuthenticated: isAuthenticatedProp }: Props) {
    const session = useSession(isAuthenticatedProp === undefined);
    const isAuthenticated = isAuthenticatedProp ?? session === "authenticated";
    const hasMultiple = images.length > 1;
    const swiperRef = useRef<SwiperType | null>(null);
    const [isPaused, setIsPaused] = useState(false);
    const [reducedMotion, setReducedMotion] = useState(false);

    useEffect(() => {
        if (typeof window === "undefined" || !window.matchMedia) {
            setReducedMotion(false);
            return;
        }

        const media = window.matchMedia("(prefers-reduced-motion: reduce)");
        setReducedMotion(media.matches);

        const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
        media.addEventListener("change", handler);
        return () => media.removeEventListener("change", handler);
    }, []);

    const handleTogglePause = () => {
        const swiper = swiperRef.current;
        if (!swiper || !swiper.autoplay) return;

        if (isPaused) {
            swiper.autoplay.start();
        } else {
            swiper.autoplay.stop();
        }
        setIsPaused((prev) => !prev);
    };

    useEffect(() => {
        if (reducedMotion) swiperRef.current?.autoplay?.stop();
    }, [reducedMotion]);

    const autoplayConfig =
        hasMultiple && !reducedMotion
            ? { delay: 5000, disableOnInteraction: false }
            : false;

    return (
        <section
            className="relative w-full min-h-[calc(100dvh-var(--header-height)-160px)] py-16 md:py-24 flex items-center overflow-hidden"
            aria-roledescription="carrusel"
            aria-label="Animes destacados"
            aria-live="polite"
        >
            {images.length > 0 ? (
                <div className="absolute inset-0 -z-20">
                    <Swiper
                        onSwiper={(swiper) => {
                            swiperRef.current = swiper;
                        }}
                        modules={[Autoplay, EffectFade, Pagination]}
                        effect="fade"
                        fadeEffect={{ crossFade: true }}
                        speed={reducedMotion ? 0 : undefined}
                        slidesPerView={1}
                        loop={hasMultiple}
                        autoplay={autoplayConfig}
                        pagination={hasMultiple ? { clickable: true } : false}
                        className="w-full h-full"
                    >
                        {images.map((image, index) => (
                            <SwiperSlide
                                key={image}
                                className="relative w-full h-full"
                                aria-label={`Diapositiva ${index + 1} de ${images.length}`}
                                aria-roledescription="slide"
                            >
                                <Image
                                    src={image}
                                    alt={`Hero Image ${index + 1}`}
                                    fill
                                    preload={index === 0}
                                    loading={index === 0 ? "eager" : "lazy"}
                                    className="object-cover object-center"
                                />
                            </SwiperSlide>
                        ))}
                    </Swiper>
                </div>
            ) : (
                <div className="hero-fallback absolute inset-0 -z-20 bg-overlay-dark" />
            )}

            <div
                className="absolute inset-0 -z-10 bg-linear-to-r from-overlay-dark/90 via-overlay-dark/60 to-overlay-dark/10"
                aria-hidden="true"
            />
            <div
                className="md:hidden absolute inset-0 -z-10 bg-overlay-dark/45"
                aria-hidden="true"
            />
            <div
                className="absolute inset-x-0 bottom-0 h-2/5 -z-10 bg-linear-to-t from-bg-primary to-transparent"
                aria-hidden="true"
            />

            {hasMultiple && !reducedMotion && (
                <button
                    type="button"
                    onClick={handleTogglePause}
                    aria-label={isPaused ? "Reanudar carrusel" : "Pausar carrusel"}
                    aria-pressed={isPaused}
                    className={clsx(
                        "absolute bottom-4 right-4 z-20",
                        "flex items-center justify-center",
                        "w-9 h-9 rounded-full",
                        "bg-overlay-dark/60 border border-surface-light/15",
                        "text-text-light/80 hover:text-text-light hover:bg-overlay-dark/80",
                        "transition-colors duration-fast",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/50"
                    )}
                >
                    {isPaused ? <FiPlay className="w-4 h-4" /> : <FiPause className="w-4 h-4" />}
                </button>
            )}

            <div className="container">
                <div className="flex flex-col max-w-2xl text-text-light animate-fade-in-up motion-reduce:animate-none">
                    <h1 className="text-[36px] leading-[1.08] md:text-[56px] md:leading-[1.04] font-medium tracking-[-0.02em] md:tracking-[-0.03em] text-balance">
                        Tus series de la temporada, episodio por episodio
                    </h1>

                    <p className="mt-6 max-w-xl text-lg leading-7 md:text-xl md:leading-[30px] text-text-light/75 text-pretty">
                        Anitrack sincroniza tu lista de MyAnimeList, te muestra qué se emite cada día y te ayuda a elegir qué ver después.
                    </p>

                    <div className="flex flex-wrap items-center gap-3 mt-10">
                        <Link
                            href="/animes"
                            className={clsx(
                                "inline-flex h-12 items-center rounded-lg px-5",
                                "bg-surface-light text-overlay-dark text-body-md font-medium",
                                "shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]",
                                "hover:bg-surface-light/90 active:scale-[0.98]",
                                "transition-[background-color,transform] duration-fast",
                                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary focus-visible:ring-offset-2 focus-visible:ring-offset-overlay-dark"
                            )}
                        >
                            Explorar animes
                        </Link>

                        <Link
                            href={isAuthenticated ? "/mi-lista" : "/iniciar-sesion"}
                            className={clsx(
                                "inline-flex h-12 items-center rounded-lg px-5",
                                "bg-surface-light/10 border border-surface-light/20 text-text-light text-body-md font-medium",
                                "hover:bg-surface-light/15 active:scale-[0.98]",
                                "transition-[background-color,transform] duration-fast",
                                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary focus-visible:ring-offset-2 focus-visible:ring-offset-overlay-dark"
                            )}
                        >
                            {isAuthenticated ? "Mi lista" : "Iniciar sesión"}
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}
