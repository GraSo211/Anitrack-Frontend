import Link from "next/link";
import AnimatedNumber from "@/components/general-components/AnimatedNumber";
import type { GenreStat, ScoreBucket, StatusDistributionItem } from "@/utils/profileStats";

export const formatPercent = (value: number) => `${value.toLocaleString("es")}%`;

/** `linked` rows open the viewer's own list, so public profiles leave them plain. */
export function StatusList({ items, linked = false }: { items: StatusDistributionItem[]; linked?: boolean }) {
  return (
    <>
      <div
        className="flex h-2 w-full gap-px overflow-hidden rounded-full bg-bg-tertiary"
        role="img"
        aria-label="Distribución por estado de la lista"
      >
        {items.map(
          (s) =>
            s.count > 0 && (
              <div
                key={s.status}
                className={`h-full ${s.bgClass}`}
                style={{ width: `${s.percent}%` }}
                aria-hidden="true"
              />
            )
        )}
      </div>
      <p className="sr-only">
        {items.map((s) => `${s.label}: ${s.count} (${s.percent}%)`).join(", ")}
      </p>
      <ul className={`mt-4 grid grid-cols-1 gap-x-6 ${linked ? "sm:grid-cols-2" : ""}`}>
        {items.map((s) => (
          <li key={s.status}>
            {linked ? (
              <Link
                href={`/mi-lista?status=${s.status}`}
                className="group -mx-2 flex h-10 items-center gap-3 rounded-lg px-2 hover:bg-bg-tertiary transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/60"
              >
                <StatusRow item={s} />
              </Link>
            ) : (
              <div className="flex h-10 items-center gap-3">
                <StatusRow item={s} />
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

function StatusRow({ item }: { item: StatusDistributionItem }) {
  return (
    <>
      <span className={`h-2 w-2 shrink-0 rounded-full ${item.bgClass}`} aria-hidden="true" />
      <span className="flex-1 text-body-sm text-text-primary">{item.label}</span>
      <span className="font-mono text-body-sm text-text-primary tabular-nums">{item.count}</span>
      <span className="w-12 text-right font-mono text-caption text-text-tertiary tabular-nums">{formatPercent(item.percent)}</span>
    </>
  );
}

export function ScoreHistogram({ histogram, mode }: { histogram: ScoreBucket[]; mode: number | null }) {
  const histogramMax = Math.max(...histogram.map((b) => b.count), 1);
  return (
    <div className="relative" role="img" aria-label="Histograma de puntajes del 1 al 10">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-48 flex flex-col justify-between" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="border-t border-border-subtle" />
        ))}
      </div>
      <div className="relative flex h-48 items-end gap-2 sm:gap-3">
        {histogram.map((bucket) => {
          const isMode = mode === bucket.score;
          const pct = bucket.count > 0 ? (bucket.count / histogramMax) * 100 : 0;
          return (
            <div key={bucket.score} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              {bucket.count > 0 && (
                <span className={`font-mono text-caption tabular-nums ${isMode ? "text-text-primary" : "text-text-tertiary"}`}>
                  {bucket.count}
                </span>
              )}
              <div
                className={`w-full rounded-t-[4px] ${isMode ? "bg-accent-primary" : "bg-bg-quinary"}`}
                style={{ height: `${pct}%`, minHeight: bucket.count > 0 ? 2 : 0 }}
                aria-hidden="true"
              />
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex gap-2 sm:gap-3 border-t border-border-default pt-2" aria-hidden="true">
        {histogram.map((bucket) => (
          <span
            key={bucket.score}
            className={`flex-1 text-center font-mono text-caption tabular-nums ${mode === bucket.score ? "text-accent-ink" : "text-text-tertiary"}`}
          >
            {bucket.score}
          </span>
        ))}
      </div>
    </div>
  );
}

export function GenreBars({ genres }: { genres: GenreStat[] }) {
  if (genres.length === 0) {
    return <p className="text-body-sm text-text-secondary">No hay géneros disponibles.</p>;
  }
  return (
    <ul className="flex flex-col gap-3">
      {genres.map((g) => (
        <li key={g.name}>
          <div className="mb-1 flex justify-between text-body-sm">
            <span className="text-text-primary">{g.name}</span>
            <span className="font-mono text-caption text-text-tertiary tabular-nums">{formatPercent(g.percent)}</span>
          </div>
          <div className="h-1 w-full overflow-hidden rounded-full bg-bg-tertiary">
            <div className="h-full rounded-full bg-text-tertiary" style={{ width: `${g.percent}%` }} aria-hidden="true" />
          </div>
          <span className="sr-only">
            {g.name}: {g.count} animes, {g.percent}%
          </span>
        </li>
      ))}
    </ul>
  );
}

export function Panel({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-border-default bg-bg-secondary p-5 md:p-6">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-heading-md text-text-primary">{title}</h2>
          {subtitle && <p className="mt-1 text-body-sm text-text-tertiary">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function KpiCard({ label, value, note }: { label: string; value: number; note?: string }) {
  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-border-default bg-bg-secondary p-4 md:p-5">
      <span className="text-body-sm text-text-secondary">{label}</span>
      <span className="font-mono text-[28px] leading-none text-text-primary tabular-nums">
        <AnimatedNumber value={value} />
      </span>
      {note && <span className="text-caption text-text-tertiary">{note}</span>}
    </div>
  );
}
