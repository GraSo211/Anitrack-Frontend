"use client";

import { clsx } from "clsx";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { FiChevronLeft, FiChevronRight, FiX } from "react-icons/fi";
import CoverImageWithFallback from "@/components/general-components/CoverImageWithFallback";
import RecapShare from "@/components/recap/RecapShare";
import type { Recap, RecapTitle, RecapView } from "@/types/user/Recap";
import { GAMES } from "@/utils/games/games";
import { hoursOf, plural } from "@/utils/recapText";

type Slide = { key: string; accent?: boolean; content: ReactNode };

/** One statement per slide. Native horizontal scrolling moves between them; the buttons only help. */
export default function RecapStory({ view, recap, onEdit }: { view: RecapView; recap: Recap; onEdit: () => void }) {
  const track = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const previous = useRef<HTMLButtonElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  // Set while a button moves the track, so slides passed on the way are not marked as current.
  const target = useRef<number | null>(null);

  const slides = buildSlides(view, recap);
  const last = slides.length;
  const total = slides.length + 1;

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    let settle: ReturnType<typeof setTimeout>;
    const onScroll = () => {
      const index = Math.round(element.scrollLeft / Math.max(element.clientWidth, 1));
      if (target.current === null || target.current === index) setCurrent(index);
      clearTimeout(settle);
      settle = setTimeout(() => {
        target.current = null;
        setCurrent(Math.round(element.scrollLeft / Math.max(element.clientWidth, 1)));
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

  /** An arrow is disabled at its end, which would drop the keyboard focus: the other one takes it. */
  const step = (index: number) => {
    flushSync(() => goTo(index));
    if (index === 0) next.current?.focus();
    if (index === last) previous.current?.focus();
  };

  const onAccent = Boolean(slides[current]?.accent);
  const arrow = clsx(
    "inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full transition-opacity duration-fast hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 disabled:cursor-default disabled:opacity-40",
    onAccent ? "bg-overlay-dark text-text-light focus-visible:ring-text-light" : "bg-text-primary text-bg-primary focus-visible:ring-accent-primary",
  );

  return (
    <section aria-label={`Recap ${view.year}`} aria-roledescription="carrusel" className="relative h-[calc(100dvh-var(--header-height))] min-h-[520px] overflow-hidden">
      <div className="absolute inset-x-0 top-0 z-10 flex items-center gap-3 px-4 pt-3 md:px-8">
        <div className="flex flex-1 gap-1.5">
          {Array.from({ length: total }, (_, index) => (
            <button
              key={index}
              type="button"
              aria-label={`Ir a la tarjeta ${index + 1}`}
              aria-current={index === current ? "true" : undefined}
              onClick={() => goTo(index)}
              className="group flex h-6 flex-1 cursor-pointer items-center rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text-primary"
            >
              <span className={clsx("w-full rounded-full transition-all duration-fast", index === current ? "h-1.5" : "h-1", index <= current ? "bg-text-light" : "bg-text-light/35", !onAccent && (index <= current ? "bg-text-primary!" : "bg-text-primary/30!"))} />
            </button>
          ))}
        </div>
        <Link href="/perfil" aria-label="Cerrar recap" className={clsx("inline-flex h-10 w-10 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2", onAccent ? "text-text-light focus-visible:ring-text-light" : "text-text-primary focus-visible:ring-text-primary")}>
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
        {slides.map(({ key, accent, content }, index) => (
          <SlideFrame key={key} index={index} total={total} accent={accent}>{content}</SlideFrame>
        ))}
        <SlideFrame index={last} total={total}>
          <RecapShare year={view.year} active={current === last} summary={summaryOf(view.year, recap)} onEdit={onEdit} />
        </SlideFrame>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-5 z-10 flex justify-end gap-2 px-4 md:px-8 *:pointer-events-auto">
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

function SlideFrame({ index, total, accent, children }: { index: number; total: number; accent?: boolean; children: ReactNode }) {
  return (
    <div
      role="group"
      aria-roledescription="tarjeta"
      aria-label={`${index + 1} de ${total}`}
      className={clsx("h-full w-full shrink-0 snap-center overflow-y-auto", accent ? "bg-accent-primary text-text-light" : index % 2 ? "bg-bg-secondary text-text-primary" : "bg-bg-primary text-text-primary")}
    >
      <div className="container flex min-h-full flex-col justify-center gap-8 pb-24 pt-20">{children}</div>
    </div>
  );
}

const BIG = "text-[clamp(4.5rem,20vw,13rem)] font-bold leading-[0.9] tracking-tight tabular-nums";
const NAME = "text-[clamp(2.75rem,9vw,7rem)] font-bold leading-[0.95] tracking-tight break-words";
const LEAD = "text-[clamp(1.25rem,2.4vw,1.75rem)] font-medium leading-snug";

function Covers({ items, className }: { items: RecapTitle[]; className?: string }) {
  return (
    <ul className={clsx("grid grid-cols-5 gap-2 sm:gap-4", className)}>
      {items.map((item) => (
        <li key={item.id} className="min-w-0"><Cover item={item} sizes="(max-width: 640px) 20vw, 200px" /></li>
      ))}
    </ul>
  );
}

function Cover({ item, sizes }: { item: RecapTitle; sizes: string }) {
  return (
    <span className="relative block aspect-[2/3] overflow-hidden rounded-lg">
      <CoverImageWithFallback src={item.cover ?? "/coverImagePlaceholder.png"} alt={`Portada de ${item.title}`} fill sizes={sizes} className="object-cover" />
    </span>
  );
}

function summaryOf(year: number, recap: Recap) {
  return `Mi ${year} en anime: ${plural(recap.animes, "anime", "animes")}, ${plural(recap.episodes, "episodio", "episodios")} y ${plural(hoursOf(recap.minutes), "hora", "horas")}.`;
}

function buildSlides({ year, username }: RecapView, recap: Recap): Slide[] {
  const { genres, studio, topRated, longest, scores, games } = recap;
  const hours = hoursOf(recap.minutes);
  const slides: (Slide | null | false)[] = [
    {
      key: "inicio",
      accent: true,
      content: (
        <>
          <h1 className={NAME}>Tu {year} en anime</h1>
          <p className={LEAD}>{username}, esto fue lo que viste.</p>
          {topRated.length > 2 && <Covers items={topRated} className="max-w-4xl" />}
        </>
      ),
    },
    {
      key: "totales",
      content: (
        <>
          <h2 className={LEAD}>Terminaste</h2>
          <p>
            <span className={clsx(BIG, "block")}>{recap.animes.toLocaleString("es-AR")}</span>
            <span className="mt-3 block text-heading-xl">{recap.animes === 1 ? "anime" : "animes"}</span>
          </p>
          <p className={clsx(LEAD, "max-w-2xl text-text-secondary")}>
            Son <strong className="text-text-primary">{plural(recap.episodes, "episodio", "episodios")}</strong>
            {hours > 0 && <> y <strong className="text-text-primary">{plural(hours, "hora", "horas")}</strong> frente a la pantalla{hours > 48 && `, más de ${Math.floor(hours / 24)} días sin parar`}</>}.
          </p>
        </>
      ),
    },
    genres.length > 0 && {
      key: "genero",
      content: (
        <>
          <h2 className={LEAD}>Tu género del año fue</h2>
          <p className={clsx(NAME, "text-accent-ink")}>{genres[0].name}</p>
          <ul className="flex max-w-2xl flex-col gap-3">
            {genres.map(({ name, count }, index) => (
              <li key={name} className="grid grid-cols-[minmax(6rem,10rem)_1fr_2.5rem] items-center gap-3 text-body-md">
                <span className="truncate">{name}</span>
                <span className="h-3 overflow-hidden rounded-sm bg-bg-quaternary" aria-hidden="true">
                  <span className={clsx("block h-full", index === 0 ? "bg-accent-primary" : "bg-text-tertiary")} style={{ width: `${(count / genres[0].count) * 100}%` }} />
                </span>
                <span className="text-right font-mono tabular-nums">{count}</span>
              </li>
            ))}
          </ul>
        </>
      ),
    },
    studio && {
      key: "estudio",
      content: (
        <>
          <h2 className={LEAD}>El estudio que más te acompañó</h2>
          <p className={NAME}>{studio.name}</p>
          <p className={clsx(LEAD, "text-text-secondary")}>Viste {plural(studio.count, "anime suyo", "animes suyos")}.</p>
          <Covers items={studio.animes} className="max-w-3xl" />
        </>
      ),
    },
    topRated.length > 0 && {
      key: "puntuados",
      content: (
        <>
          <h2 className="text-[clamp(2.25rem,5vw,4rem)] font-bold leading-none tracking-tight">Tus mejores notas</h2>
          <ol className="flex max-w-3xl flex-col gap-2">
            {topRated.map((item) => (
              <li key={item.id} className="flex items-center gap-4">
                <span className="w-10 shrink-0 sm:w-12"><Cover item={item} sizes="56px" /></span>
                <span className="line-clamp-2 min-w-0 flex-1 text-body-lg font-medium">{item.title}</span>
                <span className="font-mono text-heading-lg tabular-nums">{item.score}</span>
              </li>
            ))}
          </ol>
        </>
      ),
    },
    longest && {
      key: "largo",
      accent: true,
      content: (
        <div className="grid items-center gap-8 sm:grid-cols-[minmax(0,16rem)_1fr] lg:gap-14">
          <span className="w-36 sm:w-full"><Cover item={longest} sizes="(max-width: 640px) 144px, 256px" /></span>
          <div className="flex min-w-0 flex-col gap-5">
            <h2 className={LEAD}>Lo más largo que terminaste</h2>
            <p className="line-clamp-4 pb-1 text-[clamp(2rem,5vw,4.5rem)] font-bold leading-[1.1] tracking-tight">{longest.title}</p>
            <p className={LEAD}>
              {plural(longest.episodes, "episodio", "episodios")}, unas {plural(hoursOf(longest.minutes), "hora", "horas")}.
            </p>
          </div>
        </div>
      ),
    },
    scores && {
      key: "notas",
      content: (
        <>
          <h2 className={clsx(LEAD, "max-w-3xl")}>{compareScores(scores.mine - scores.community)}</h2>
          <dl className="flex flex-wrap items-end gap-x-16 gap-y-8">
            <Score label="Tu promedio" value={scores.mine} className="text-accent-ink" />
            <Score label="Promedio de MyAnimeList" value={scores.community} className="text-text-secondary" />
          </dl>
          <p className="text-body-md text-text-secondary">Sobre los {scores.count} animes que puntuaste.</p>
        </>
      ),
    },
    games && {
      key: "juegos",
      content: (
        <>
          <h2 className={LEAD}>Y también jugaste</h2>
          <p>
            <span className={clsx(BIG, "block")}>{games.played.toLocaleString("es-AR")}</span>
            <span className="mt-3 block text-heading-xl">{games.played === 1 ? "partida" : "partidas"}</span>
          </p>
          <p className={clsx(LEAD, "max-w-2xl text-text-secondary")}>
            Tu juego favorito fue <strong className="text-text-primary">{GAMES[games.favorite].name}</strong> y tu mejor racha,{" "}
            <strong className="text-text-primary">{plural(games.bestStreak, "día", "días")}</strong>
            {games.anidlesSolved > 0 && <>. {plural(games.anidlesSolved, "Anidle resuelto", "Anidles resueltos")}</>}.
          </p>
        </>
      ),
    },
  ];
  return slides.filter((slide): slide is Slide => Boolean(slide));
}

function compareScores(difference: number) {
  if (Math.abs(difference) < 0.25) return "Puntuaste casi igual que el resto";
  return difference > 0 ? "Puntuaste más alto que el resto" : "Puntuaste más bajo que el resto";
}

function Score({ label, value, className }: { label: string; value: number; className: string }) {
  return (
    <div className="flex flex-col-reverse gap-3">
      <dt className="text-body-lg">{label}</dt>
      <dd className={clsx("text-[clamp(4rem,14vw,10rem)] font-bold leading-[0.9] tracking-tight tabular-nums", className)}>
        {value.toLocaleString("es-AR", { minimumFractionDigits: 1 })}
      </dd>
    </div>
  );
}
