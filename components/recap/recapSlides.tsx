import { clsx } from "clsx";
import type { CSSProperties, ReactNode } from "react";
import AnimatedNumber from "@/components/general-components/AnimatedNumber";
import CoverImageWithFallback from "@/components/general-components/CoverImageWithFallback";
import type { Recap, RecapTitle, RecapView } from "@/types/user/Recap";
import { GAMES } from "@/utils/games/games";
import { hoursOf, plural } from "@/utils/recapText";

export type Slide = {
  key: string;
  /** Anime whose art fills the background and whose opening plays; null only without any. */
  anime: RecapTitle | null;
  /** `active` starts the counters when the slide is reached; `start` is drawn on the first one. */
  content: (active: boolean, start: ReactNode) => ReactNode;
};

const PLACEHOLDER = "/coverImagePlaceholder.png";
const BIG = "text-[clamp(4.5rem,20vw,13rem)] font-bold leading-[0.9] tracking-tight tabular-nums";
const NAME = "text-[clamp(2.75rem,9vw,7rem)] font-bold leading-[0.95] tracking-tight break-words";
const LEAD = "text-[clamp(1.25rem,2.4vw,1.75rem)] font-medium leading-snug";
const SOFT = "text-text-light/80";
/** The accent for dark backgrounds, whatever the theme. */
const ACCENT = "text-[#7A9DFF]";

const step = (i: number) => ({ "--i": i }) as CSSProperties;

/** The year's anime worth showing, best first and without repeats. */
export function featuredAnime({ topRated, studio, longest }: Recap): RecapTitle[] {
  const all = [...topRated, ...(longest ? [longest] : []), ...(studio?.animes ?? [])];
  return all.filter((item, index) => all.findIndex(({ id }) => id === item.id) === index);
}

function Cover({ item, sizes }: { item: RecapTitle; sizes: string }) {
  return (
    <span className="relative block aspect-[2/3] overflow-hidden rounded-lg shadow-xl">
      <CoverImageWithFallback src={item.cover ?? PLACEHOLDER} alt={`Portada de ${item.title}`} fill sizes={sizes} className="object-cover" />
    </span>
  );
}

function Covers({ items, from, className }: { items: RecapTitle[]; from: number; className?: string }) {
  return (
    <ul className={clsx("grid grid-cols-5 gap-2 sm:gap-4", className)}>
      {items.map((item, index) => (
        <li key={item.id} className="recap-in min-w-0" style={step(from + index)}><Cover item={item} sizes="(max-width: 640px) 20vw, 200px" /></li>
      ))}
    </ul>
  );
}

function Count({ value, active, label }: { value: number; active: boolean; label: string }) {
  return (
    <p className="recap-in" style={step(1)}>
      <span className={clsx(BIG, "block")}>{active ? <AnimatedNumber value={value} /> : value.toLocaleString("es-AR")}</span>
      <span className="mt-3 block text-heading-xl">{label}</span>
    </p>
  );
}

function Score({ label, value, i, className }: { label: string; value: number; i: number; className?: string }) {
  return (
    <div className="recap-in flex flex-col-reverse gap-3" style={step(i)}>
      <dt className="text-body-lg">{label}</dt>
      <dd className={clsx("text-[clamp(4rem,14vw,10rem)] font-bold leading-[0.9] tracking-tight tabular-nums", className)}>
        {value.toLocaleString("es-AR", { minimumFractionDigits: 1 })}
      </dd>
    </div>
  );
}

function compareScores(difference: number) {
  if (Math.abs(difference) < 0.25) return "Puntuaste casi igual que el resto";
  return difference > 0 ? "Puntuaste más alto que el resto" : "Puntuaste más bajo que el resto";
}

/** One statement per slide; the ones without data are left out. */
export function buildSlides({ year, username }: RecapView, recap: Recap): Slide[] {
  const { genres, studio, topRated, longest, scores, games } = recap;
  const hours = hoursOf(recap.minutes);
  const featured = featuredAnime(recap);

  const slides: (Slide | null | false)[] = [
    {
      key: "inicio",
      anime: null,
      content: (_active, start) => (
        <>
          <h1 className={clsx(NAME, "recap-in")}>Tu {year} en anime</h1>
          <p className={clsx(LEAD, "recap-in")} style={step(1)}>{username}, esto fue lo que viste.</p>
          {topRated.length > 2 && <Covers items={topRated} from={2} className="max-w-3xl" />}
          <div className="recap-in" style={step(6)}>{start}</div>
        </>
      ),
    },
    {
      key: "totales",
      anime: null,
      content: (active) => (
        <>
          <h2 className={clsx(LEAD, "recap-in")}>Terminaste</h2>
          <Count value={recap.animes} active={active} label={recap.animes === 1 ? "anime" : "animes"} />
          <p className={clsx(LEAD, SOFT, "recap-in max-w-2xl")} style={step(4)}>
            Son <strong className="text-text-light">{plural(recap.episodes, "episodio", "episodios")}</strong>
            {hours > 0 && <> y <strong className="text-text-light">{plural(hours, "hora", "horas")}</strong> frente a la pantalla{hours > 48 && `, más de ${Math.floor(hours / 24)} días sin parar`}</>}.
          </p>
        </>
      ),
    },
    genres.length > 0 && {
      key: "genero",
      anime: null,
      content: () => (
        <>
          <h2 className={clsx(LEAD, "recap-in")}>Tu género del año fue</h2>
          <p className={clsx(NAME, ACCENT, "recap-in")} style={step(1)}>{genres[0].name}</p>
          <ul className="flex max-w-2xl flex-col gap-3">
            {genres.map(({ name, count }, index) => (
              <li key={name} className="recap-in grid grid-cols-[minmax(6rem,10rem)_1fr_2.5rem] items-center gap-3 text-body-md" style={step(index + 2)}>
                <span className="truncate">{name}</span>
                <span className="h-3 overflow-hidden rounded-sm bg-text-light/20" aria-hidden="true">
                  <span className="block h-full" style={{ width: `${(count / genres[0].count) * 100}%` }}>
                    <span className={clsx("recap-bar block h-full", index === 0 ? "bg-[#7A9DFF]" : "bg-text-light/70")} style={step(index + 2)} />
                  </span>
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
      anime: studio.animes[0] ?? null,
      content: () => (
        <>
          <h2 className={clsx(LEAD, "recap-in")}>El estudio que más te acompañó</h2>
          <p className={clsx(NAME, "recap-in")} style={step(1)}>{studio.name}</p>
          <p className={clsx(LEAD, SOFT, "recap-in")} style={step(2)}>Viste {plural(studio.count, "anime suyo", "animes suyos")}.</p>
          <Covers items={studio.animes} from={3} className="max-w-3xl" />
        </>
      ),
    },
    topRated.length > 0 && {
      key: "puntuados",
      anime: topRated[0],
      content: () => (
        <>
          <h2 className="recap-in text-[clamp(2.25rem,5vw,4rem)] font-bold leading-none tracking-tight">Tus mejores notas</h2>
          <ol className="flex max-w-3xl flex-col gap-2">
            {topRated.map((item, index) => (
              <li key={item.id} className="recap-in flex items-center gap-4" style={step(index + 1)}>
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
      anime: longest,
      content: () => (
        <div className="grid items-center gap-8 sm:grid-cols-[minmax(0,16rem)_1fr] lg:gap-14">
          <span className="recap-in w-36 sm:w-full"><Cover item={longest} sizes="(max-width: 640px) 144px, 256px" /></span>
          <div className="flex min-w-0 flex-col gap-5">
            <h2 className={clsx(LEAD, "recap-in")} style={step(2)}>Lo más largo que terminaste</h2>
            <p className="recap-in line-clamp-4 pb-1 text-[clamp(2rem,5vw,4.5rem)] font-bold leading-[1.1] tracking-tight" style={step(3)}>{longest.title}</p>
            <p className={clsx(LEAD, "recap-in")} style={step(4)}>
              {plural(longest.episodes, "episodio", "episodios")}, unas {plural(hoursOf(longest.minutes), "hora", "horas")}.
            </p>
          </div>
        </div>
      ),
    },
    scores && {
      key: "notas",
      anime: null,
      content: () => (
        <>
          <h2 className={clsx(LEAD, "recap-in max-w-3xl")}>{compareScores(scores.mine - scores.community)}</h2>
          <dl className="flex flex-wrap items-end gap-x-16 gap-y-8">
            <Score label="Tu promedio" value={scores.mine} i={1} className={ACCENT} />
            <Score label="Promedio de MyAnimeList" value={scores.community} i={4} />
          </dl>
          <p className={clsx("recap-in text-body-md", SOFT)} style={step(6)}>Sobre los {scores.count} animes que puntuaste.</p>
        </>
      ),
    },
    games && {
      key: "juegos",
      anime: null,
      content: (active) => (
        <>
          <h2 className={clsx(LEAD, "recap-in")}>Y también jugaste</h2>
          <Count value={games.played} active={active} label={games.played === 1 ? "partida" : "partidas"} />
          <p className={clsx(LEAD, SOFT, "recap-in max-w-2xl")} style={step(4)}>
            Tu juego favorito fue <strong className="text-text-light">{GAMES[games.favorite].name}</strong> y tu mejor racha,{" "}
            <strong className="text-text-light">{plural(games.bestStreak, "día", "días")}</strong>
            {games.anidlesSolved > 0 && <>. {plural(games.anidlesSolved, "Anidle resuelto", "Anidles resueltos")}</>}.
          </p>
        </>
      ),
    },
  ];
  const shown = slides.filter((slide): slide is Slide => Boolean(slide));

  // Slides about nothing in particular show whatever anime the others left.
  const spare = featured.filter(({ id }) => !shown.some(({ anime }) => anime?.id === id));
  return shown.map((slide, index) => ({ ...slide, anime: slide.anime ?? spare.shift() ?? featured[index % featured.length] ?? null }));
}
