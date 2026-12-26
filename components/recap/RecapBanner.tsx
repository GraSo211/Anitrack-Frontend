"use client";

import Link from "next/link";
import { useSession } from "@/components/general-components/useSession";
import { bannerRecapYear } from "@/utils/recapSeason";

/** Announces the recap during its season, only to signed-in visitors. */
export default function RecapBanner() {
  const session = useSession();
  const year = session === "authenticated" ? bannerRecapYear() : null;
  return year && <div className="container"><RecapInvite year={year} /></div>;
}

export function RecapInvite({ year }: { year: number }) {
  return (
    <div className="flex flex-col items-start justify-between gap-5 rounded-2xl bg-accent-primary p-6 text-text-light sm:flex-row sm:items-center md:p-8">
      <div>
        <h2 className="text-heading-xl">Tu {year} en anime</h2>
        <p className="mt-1 text-body-md">Cuánto viste, qué te gustó más y una imagen para compartir.</p>
      </div>
      <Link
        href={`/recap/${year}`}
        className="inline-flex h-12 shrink-0 items-center rounded-lg bg-overlay-dark px-6 text-body-md font-medium text-text-light transition-opacity duration-fast hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text-light"
      >
        Ver mi recap
      </Link>
    </div>
  );
}
