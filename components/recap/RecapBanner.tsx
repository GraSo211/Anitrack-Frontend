"use client";

import { clsx } from "clsx";
import Link from "next/link";
import { useEffect, useState } from "react";
import CoverImageWithFallback from "@/components/general-components/CoverImageWithFallback";
import { useSession } from "@/components/general-components/useSession";
import type { RecapPreview } from "@/types/user/Recap";
import { bannerRecapYear } from "@/utils/recapSeason";
import { hoursOf, plural } from "@/utils/recapText";

/** Announces the recap during its season, only to signed-in visitors. */
export default function RecapBanner() {
  const session = useSession();
  const year = session === "authenticated" ? bannerRecapYear() : null;
  return year && <div className="container"><RecapInvite year={year} /></div>;
}

const summaryOf = ({ animes, episodes, minutes }: RecapPreview) => {
  const hours = hoursOf(minutes);
  return `Viste ${plural(animes, "anime", "animes")}: ${plural(episodes, "episodio", "episodios")}${hours > 0 ? ` en ${plural(hours, "hora", "horas")}` : ""}.`;
};

/** Covers sit at two heights and run past the bottom edge. */
const SLOTS = ["mt-6 md:mt-16", "mt-2 md:mt-8", "mt-6 md:mt-16"];

/** Invitation made with the visitor's own year. Without it, the text stands alone. */
export function RecapInvite({ year }: { year: number }) {
  // undefined while loading, null when there is nothing to show.
  const [preview, setPreview] = useState<RecapPreview | null>();

  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      try {
        const response = await fetch(`/recap/${year}/resumen`, { cache: "no-store", signal: controller.signal });
        const loaded: RecapPreview | null = response.ok ? await response.json() : null;
        if (!controller.signal.aborted) setPreview(loaded);
      } catch {
        if (!controller.signal.aborted) setPreview(null);
      }
    })();
    return () => controller.abort();
  }, [year]);

  const covers = preview?.covers ?? [];
  const showCovers = preview === undefined || covers.length > 0;

  return (
    <div className="grid overflow-hidden rounded-2xl border border-border-default bg-bg-secondary md:h-72 md:grid-cols-[minmax(0,1fr)_auto]">
      <div className="flex flex-col items-start justify-center gap-6 p-6 md:p-10">
        <div className="flex flex-col gap-3">
          <h2 className="text-[clamp(2.25rem,3.75vw,3.25rem)] text-balance font-bold leading-none tracking-tight text-text-primary">Tu {year} en anime</h2>
          <p className="text-balance text-body-lg text-text-secondary">{preview ? summaryOf(preview) : "Cuánto viste, qué te gustó más y una imagen para compartir."}</p>
        </div>
        <Link
          href={`/recap/${year}`}
          className="inline-flex h-12 shrink-0 items-center rounded-lg bg-accent-primary px-6 text-body-md font-medium text-text-light transition-colors duration-fast hover:bg-accent-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-secondary"
        >
          Ver mi recap
        </Link>
      </div>
      {showCovers && (
        <div data-covers aria-hidden="true" className="flex h-36 justify-center gap-3 overflow-hidden px-6 md:h-full md:pl-0 md:pr-10">
          {SLOTS.slice(0, preview ? covers.length : SLOTS.length).map((offset, index) => (
            <div key={index} className={clsx("relative aspect-[2/3] w-24 shrink-0 self-start overflow-hidden rounded-lg bg-bg-tertiary md:w-44", offset, index === 2 && "md:max-lg:hidden")}>
              {covers[index] && <CoverImageWithFallback src={covers[index]} alt="" fill sizes="(max-width: 767px) 96px, 176px" className="animate-fade-in object-cover" />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
