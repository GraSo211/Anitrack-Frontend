"use client";

import { clsx } from "clsx";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { FiChevronLeft, FiChevronRight, FiMusic, FiPlay, FiVolume2, FiVolumeX, FiX } from "react-icons/fi";
import { getRecapMedia } from "@/actions/user/recap";
import CoverImageWithFallback from "@/components/general-components/CoverImageWithFallback";
import RecapShare from "@/components/recap/RecapShare";
import { buildSlides } from "@/components/recap/recapSlides";
import { useSoundtrack } from "@/components/recap/useSoundtrack";
import type { Recap, RecapMedia, RecapTitle, RecapView } from "@/types/user/Recap";
import { featuredAnime } from "@/utils/recapAnime";
import { hoursOf, plural } from "@/utils/recapText";

const NO_MEDIA: RecapMedia = { banners: {}, tracks: {} };

/**
 * One statement per slide, over the art of the year's anime and with their openings.
 * Native horizontal scrolling moves between slides; the buttons only help.
 */
export default function RecapStory({ view, recap, onEdit }: { view: RecapView; recap: Recap; onEdit: () => void }) {
  const track = useRef<HTMLDivElement>(null);
  const previous = useRef<HTMLButtonElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  // Set while a button moves the track, so slides passed on the way are not marked as current.
  const target = useRef<number | null>(null);
  const [current, setCurrent] = useState(0);
  // null while loading.
  const [media, setMedia] = useState<RecapMedia | null>(null);

  const slides = useMemo(() => buildSlides(view, recap), [view, recap]);

  useEffect(() => {
    let active = true;
    // In the order they will be heard, so the first song is ready first.
    const ids = [...slides.slice(1), slides[0]].flatMap(({ anime }) => anime?.id ?? []);
    getRecapMedia([...new Set(ids)])
      .catch(() => NO_MEDIA)
      .then((loaded) => active && setMedia(loaded));
    return () => {
      active = false;
    };
  }, [slides]);

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    let settle: ReturnType<typeof setTimeout>;
    const position = () => Math.round(element.scrollLeft / Math.max(element.clientWidth, 1));
    const onScroll = () => {
      if (target.current === null || target.current === position()) setCurrent(position());
      clearTimeout(settle);
      settle = setTimeout(() => {
        target.current = null;
        setCurrent(position());
      }, 150);
    };
    element.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(settle);
      element.removeEventListener("scroll", onScroll);
    };
  }, []);

  const goTo = (index: number) => {
    const element = track.current;
    if (!element) return;
    target.current = index;
    setCurrent(index);
    element.scrollTo?.({ left: index * element.clientWidth });
  };

  const { banners, tracks } = media ?? NO_MEDIA;
  const hasMusic = Object.keys(tracks).length > 0;
  const mayHaveMusic = media === null || hasMusic;

  const last = slides.length;
  const total = slides.length + 1;

  // Slides of anime without an opening borrow one, so the music never stops.
  const playlist = useMemo(() => {
    const available = featuredAnime(recap).flatMap(({ id }) => tracks[id] ?? []);
    return (id: number | undefined, index: number) => (id !== undefined && tracks[id]) || available[index % available.length] || null;
  }, [recap, tracks]);
  // The intro is silent: it already gets the song of the slide that starts the music.
  const heard = Math.max(current, 1);
  const song = playlist(slides[heard]?.anime?.id, heard);
  const nextSong = playlist(slides[heard + 1]?.anime?.id, heard + 1);
  const sound = useSoundtrack(song?.token ?? null, nextSong?.token ?? null);

  const start = (withMusic: boolean) => {
    if (withMusic) sound.turnOn();
    goTo(1);
  };
  const startButtons = (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      <button
        type="button"
        onClick={() => start(mayHaveMusic)}
        className="inline-flex h-12 cursor-pointer items-center gap-2.5 rounded-lg bg-text-light px-6 text-body-md font-medium text-overlay-dark transition-opacity duration-fast hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary"
      >
        <FiPlay className="h-5 w-5" aria-hidden="true" />
        Empezar
      </button>
      {mayHaveMusic && (
        <button
          type="button"
          onClick={() => start(false)}
          className="cursor-pointer rounded py-2 text-body-sm text-text-light underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text-light"
        >
          Empezar sin música
        </button>
      )}
    </div>
  );

  const playingSong = Object.values(tracks).find((item) => item.token === sound.playingToken);

  /** An arrow is disabled at its end, which would drop the keyboard focus: the other one takes it. */
  const step = (index: number) => {
    flushSync(() => goTo(index));
    if (index === 0) next.current?.focus();
    if (index === last) previous.current?.focus();
  };

  // The last slide follows the theme; the others are always dark.
  const dark = current !== last;
  const ring = dark ? "focus-visible:ring-text-light" : "focus-visible:ring-accent-primary";
  const control = clsx("inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2", ring, dark ? "text-text-light" : "text-text-primary");
  const arrow = clsx(
    "inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full transition-opacity duration-fast hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 disabled:cursor-default disabled:opacity-40",
    ring,
    dark ? "bg-text-light text-overlay-dark" : "bg-text-primary text-bg-primary",
  );

  return (
    <section aria-label={`Recap ${view.year}`} aria-roledescription="carrusel" className="relative h-[calc(100dvh-var(--header-height))] min-h-[520px] overflow-hidden bg-overlay-dark">
      <div className="absolute inset-x-0 top-0 z-10 flex items-center gap-1 px-4 pt-3 md:px-8">
        <div className="mr-2 flex flex-1 gap-1.5">
          {Array.from({ length: total }, (_, index) => (
            <button
              key={index}
              type="button"
              aria-label={`Ir a la tarjeta ${index + 1}`}
              aria-current={index === current ? "true" : undefined}
              onClick={() => goTo(index)}
              className={clsx("flex h-6 flex-1 cursor-pointer items-center rounded focus-visible:outline-none focus-visible:ring-2", ring)}
            >
              <span className={clsx("w-full rounded-full transition-all duration-fast", index === current ? "h-1.5" : "h-1", dark ? "bg-text-light" : "bg-text-primary", index > current && "opacity-35")} />
            </button>
          ))}
        </div>
        {hasMusic && (
          <button type="button" aria-label={sound.on ? "Silenciar" : "Activar música"} onClick={sound.on ? sound.turnOff : sound.turnOn} className={control}>
            {sound.on ? <FiVolume2 className="h-5 w-5" aria-hidden="true" /> : <FiVolumeX className="h-5 w-5" aria-hidden="true" />}
          </button>
        )}
        <Link href="/perfil" aria-label="Cerrar recap" className={control}>
          <FiX className="h-5 w-5" aria-hidden="true" />
        </Link>
      </div>

      <div
        ref={track}
        tabIndex={0}
        role="group"
        aria-label="Tarjetas"
        className="flex h-full snap-x snap-mandatory touch-manipulation overflow-x-auto overscroll-x-contain [scrollbar-width:none] focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-accent-ink motion-safe:scroll-smooth"
      >
        {slides.map(({ key, anime, content }, index) => (
          <SlideFrame
            key={key}
            index={index}
            total={total}
            active={index === current}
            className="text-text-light"
            background={anime && <Art anime={anime} banner={banners[anime.id]} priority={index === 0} />}
          >
            {content(index === current, startButtons)}
          </SlideFrame>
        ))}
        <SlideFrame index={last} total={total} active={current === last} className="bg-bg-primary text-text-primary">
          <div className="recap-in">
            <RecapShare year={view.year} active={current === last} summary={summaryOf(view.year, recap)} onEdit={onEdit} />
          </div>
        </SlideFrame>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-5 z-10 flex items-center justify-end gap-2 px-4 md:px-8 *:pointer-events-auto">
        {sound.on && song && !playingSong && (
          <p role="status" className={clsx("mr-auto text-body-sm", dark ? "text-text-light" : "text-text-secondary")}>Cargando música…</p>
        )}
        {playingSong && (
          <p className={clsx("mr-auto flex min-w-0 items-center gap-2 text-body-sm", dark ? "text-text-light" : "text-text-secondary")}>
            <FiMusic className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate"><span className="font-medium">{playingSong.song}</span>{playingSong.artist && ` · ${playingSong.artist}`}</span>
          </p>
        )}
        <button ref={previous} type="button" aria-label="Tarjeta anterior" disabled={current === 0} onClick={() => step(current - 1)} className={arrow}>
          <FiChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <button ref={next} type="button" aria-label="Tarjeta siguiente" disabled={current === last} onClick={() => step(current + 1)} className={arrow}>
          <FiChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <p role="status" className="sr-only">{`Tarjeta ${current + 1} de ${total}`}</p>
    </section>
  );
}

function SlideFrame({ index, total, active, className, background, children }: {
  index: number;
  total: number;
  active: boolean;
  className: string;
  background?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      role="group"
      aria-roledescription="tarjeta"
      aria-label={`${index + 1} de ${total}`}
      data-active={active}
      className={clsx("recap-slide relative h-full w-full shrink-0 snap-center overflow-hidden", className)}
    >
      {background}
      <div className="relative h-full overflow-y-auto">
        <div className="container flex min-h-full flex-col justify-center gap-8 pb-24 pt-20">{children}</div>
      </div>
    </div>
  );
}

/** Wide screens get the banner; upright ones, the cover, which would be cropped less. */
function Art({ anime, banner, priority }: { anime: RecapTitle; banner?: string; priority: boolean }) {
  const cover = anime.cover ?? "/coverImagePlaceholder.png";
  const image = (src: string, className?: string) => (
    <CoverImageWithFallback key={src} src={src} alt="" fill sizes="100vw" loading={priority ? "eager" : "lazy"} className={clsx("recap-art object-cover", className)} />
  );
  return (
    <div className="absolute inset-0" aria-hidden="true">
      {banner ? <>{image(cover, "landscape:hidden")}{image(banner, "portrait:hidden")}</> : image(cover, "object-[50%_25%]")}
      <div className="absolute inset-0 bg-overlay-dark/72" />
    </div>
  );
}

function summaryOf(year: number, recap: Recap) {
  return `Mi ${year} en anime: ${plural(recap.animes, "anime", "animes")}, ${plural(recap.episodes, "episodio", "episodios")} y ${plural(hoursOf(recap.minutes), "hora", "horas")}.`;
}
