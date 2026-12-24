"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import { useSession } from "@/components/general-components/useSession";
import RecommendationRow from "@/components/recommendations/RecommendationRow";
import RecommendationRowSkeleton from "@/components/recommendations/RecommendationRowSkeleton";
import type { Recommendations } from "@/types/anime/Recommendation";

/** Renders nothing without a session or without anything to recommend. */
export default function HomeRecommendations() {
  const session = useSession();
  // undefined while loading.
  const [result, setResult] = useState<Recommendations | null | undefined>(undefined);

  useEffect(() => {
    if (session !== "authenticated") return;
    const controller = new AbortController();
    fetch("/api/recommendations", { cache: "no-store", signal: controller.signal })
      .then((response): Promise<Recommendations> | null => (response.ok ? response.json() : null))
      .catch(() => null)
      .then((data) => {
        if (!controller.signal.aborted) setResult(data);
      });
    return () => controller.abort();
  }, [session]);

  if (session !== "authenticated") return null;
  if (result !== undefined && (!result || result.basedOn === 0 || result.recommendations.length === 0)) return null;

  return (
    <div className="container min-w-0">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-heading-xl text-text-primary">Recomendado para vos</h2>
          <p className="mt-1 text-body-md text-text-secondary">Según los animes que te gustaron</p>
        </div>
        <Link
          href="/recomendaciones"
          className="inline-flex items-center gap-2 rounded-lg text-body-sm font-medium text-text-secondary transition-colors duration-fast hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/60"
        >
          Ver todas
          <FiArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
      {result ? <RecommendationRow items={result.recommendations} headingLevel="h3" /> : <RecommendationRowSkeleton />}
    </div>
  );
}
