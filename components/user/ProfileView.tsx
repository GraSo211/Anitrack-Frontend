"use client";

import Image from "next/image";
import Link from "next/link";
import {
  FiAlertCircle,
  FiCalendar,
  FiArrowRight,
  FiExternalLink,
  FiGift,
  FiList,
  FiMapPin,
  FiShield,
  FiUser,
} from "react-icons/fi";
import { EnrichedAnimeItem } from "@/actions/anime-list/getAnimeListEnriched";
import AnimatedNumber from "@/components/general-components/AnimatedNumber";
import EmptyState from "@/components/general-components/EmptyState";
import ProfileAnimeCard from "@/components/user/ProfileAnimeCard";
import { User } from "@/types/user/User";
import {
  completionRate,
  formatBirthday,
  formatDate,
  humanizedDays,
  scoreHistogram,
  scoreMode,
  statusDistribution,
  topGenres,
  topRated,
} from "@/utils/profileStats";
import { LIST_STATUS_LABELS } from "@/components/anime-general/animeList/listStatus";

const formatPercent = (value: number) => `${value.toLocaleString("es")}%`;

const GENDER_LABELS: Record<string, string> = {
  male: "Masculino",
  female: "Femenino",
  "non-binary": "No binario",
};

export default function ProfileView({
  user,
  animeList,
}: {
  user: User;
  animeList: EnrichedAnimeItem[] | null;
}) {
  const stats = user.statistics;
  const list = animeList ?? [];
  const hasList = list.length > 0;

  const statusDist = stats ? statusDistribution(stats) : [];
  const histogram = scoreHistogram(list);
  const mode = scoreMode(histogram);
  const genres = topGenres(list, 6);
  const best = topRated(list, 6);

  const daysByStatus = stats
    ? [
        { label: LIST_STATUS_LABELS.watching, value: stats.daysWatching, accent: true },
        { label: LIST_STATUS_LABELS.completed, value: stats.daysCompleted, accent: false },
        { label: LIST_STATUS_LABELS.on_hold, value: stats.daysOnHold, accent: false },
        { label: LIST_STATUS_LABELS.dropped, value: stats.daysDropped, accent: false },
      ]
    : [];
  const maxDays = Math.max(...daysByStatus.map((d) => d.value), 1);
  const histogramMax = Math.max(...histogram.map((b) => b.count), 1);
  const birthday = formatBirthday(user.birthday);
  const joined = formatDate(user.joinedAt);
  const metaItems = [
    user.location && { icon: FiMapPin, text: user.location },
    user.gender && { icon: FiUser, text: GENDER_LABELS[user.gender.toLowerCase()] ?? user.gender },
    birthday && { icon: FiGift, text: birthday },
    joined && { icon: FiCalendar, text: `Miembro desde ${joined}` },
  ].filter(Boolean) as { icon: typeof FiMapPin; text: string }[];

  return (
    <div className="container py-12 text-text-primary flex flex-col gap-10">
      <section className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-6">
        <Image
          src={user.picture ?? "/coverImagePlaceholder.png"}
          alt={`Avatar de ${user.name}`}
          width={96}
          height={96}
          className="h-20 w-20 md:h-24 md:w-24 shrink-0 rounded-2xl object-cover border border-border-default"
        />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="text-display-md text-text-primary">{user.name}</h1>
            {user.admin && (
              <span className="inline-flex items-center gap-1.5 text-body-sm text-text-tertiary">
                <FiShield className="h-4 w-4" aria-hidden="true" />
                Administrador
              </span>
            )}
          </div>

          {metaItems.length > 0 && (
            <ul className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-body-sm text-text-secondary">
              {metaItems.map(({ icon: Icon, text }) => (
                <li key={text} className="inline-flex items-center gap-2">
                  <Icon className="h-4 w-4 text-text-tertiary" aria-hidden="true" />
                  {text}
                </li>
              ))}
            </ul>
          )}
        </div>

        <Link
          href={user.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9 shrink-0 items-center gap-2 self-start sm:self-center rounded-lg border border-border-default bg-bg-secondary px-3 text-body-sm text-text-primary hover:bg-bg-tertiary transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/60"
        >
          Ver en MyAnimeList
          <FiExternalLink className="h-4 w-4 text-text-tertiary" aria-hidden="true" />
        </Link>
      </section>

      {stats === null ? (
        <EmptyState
          icon={<FiAlertCircle className="w-10 h-10" />}
          title="Estadísticas no disponibles"
          description="MyAnimeList no devolvió estadísticas para esta cuenta."
          action={
            <Link
              href={user.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-body-sm font-medium bg-accent-primary text-text-light hover:bg-accent-primary-hover transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/50"
            >
              Ver perfil en MAL
            </Link>
          }
        />
      ) : (
        <>
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard label="Animes en lista" value={stats.numTotal} />
            <KpiCard label="Episodios vistos" value={stats.episodesWatched} />
            <KpiCard label="Días de anime" value={stats.daysTotal} note={humanizedDays(stats.daysTotal)} />
            <KpiCard label="Nota media" value={stats.meanScore} />
          </section>

          {hasList ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 flex flex-col gap-6">
                <Panel
                  title="Estado de la lista"
                  action={
                    <Link
                      href="/mi-lista"
                      className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border border-border-default bg-bg-secondary px-3 text-body-sm text-text-primary hover:bg-bg-tertiary transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/60"
                    >
                      Ver mi lista
                      <FiArrowRight className="h-4 w-4 text-text-tertiary" aria-hidden="true" />
                    </Link>
                  }
                >
                  <div
                    className="flex h-2 w-full gap-px overflow-hidden rounded-full bg-bg-tertiary"
                    role="img"
                    aria-label="Distribución por estado de la lista"
                  >
                    {statusDist.map(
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
                    {statusDist.map((s) => `${s.label}: ${s.count} (${s.percent}%)`).join(", ")}
                  </p>
                  <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-6">
                    {statusDist.map((s) => (
                      <li key={s.status}>
                        <Link
                          href={`/mi-lista?status=${s.status}`}
                          className="group -mx-2 flex h-10 items-center gap-3 rounded-lg px-2 hover:bg-bg-tertiary transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/60"
                        >
                          <span className={`h-2 w-2 shrink-0 rounded-full ${s.bgClass}`} aria-hidden="true" />
                          <span className="flex-1 text-body-sm text-text-primary">{s.label}</span>
                          <span className="font-mono text-body-sm text-text-primary tabular-nums">{s.count}</span>
                          <span className="w-12 text-right font-mono text-caption text-text-tertiary tabular-nums">{formatPercent(s.percent)}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </Panel>

                <Panel title="Distribución de notas" subtitle={mode ? `La nota que más ponés es ${mode}` : undefined}>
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
                </Panel>

                <Panel title="Mejor puntuados">
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                    {best.map((anime) => (
                      <ProfileAnimeCard key={anime.id} anime={anime} />
                    ))}
                  </div>
                </Panel>
              </div>

              <aside className="flex flex-col gap-6">
                <Panel title="Gustos" subtitle="Porcentaje de tu lista con cada género">
                  {genres.length > 0 ? (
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
                  ) : (
                    <p className="text-body-sm text-text-secondary">No hay géneros disponibles.</p>
                  )}
                </Panel>

                <Panel title="Tiempo" subtitle="Días de anime por estado">
                  <ul className="flex flex-col gap-3">
                    {daysByStatus.map((row) => (
                      <li key={row.label}>
                        <div className="mb-1 flex justify-between text-body-sm">
                          <span className="text-text-secondary">{row.label}</span>
                          <span className="font-mono text-caption text-text-primary tabular-nums">
                            {row.value.toLocaleString("es")} d
                          </span>
                        </div>
                        <div className="h-1 w-full overflow-hidden rounded-full bg-bg-tertiary">
                          <div
                            className={`h-full rounded-full ${row.accent ? "bg-accent-primary" : "bg-text-tertiary"}`}
                            style={{ width: `${(row.value / maxDays) * 100}%` }}
                            aria-hidden="true"
                          />
                        </div>
                      </li>
                    ))}
                  </ul>

                  <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-border-subtle pt-4">
                    <div>
                      <dt className="text-caption text-text-tertiary">Tasa de finalización</dt>
                      <dd className="mt-1 font-mono text-heading-md text-text-primary tabular-nums">{formatPercent(completionRate(list))}</dd>
                    </div>
                    <div>
                      <dt className="text-caption text-text-tertiary">Revisitas</dt>
                      <dd className="mt-1 font-mono text-heading-md text-text-primary tabular-nums">{stats.timesRewatched}</dd>
                    </div>
                  </dl>
                </Panel>
              </aside>
            </div>
          ) : (
            <EmptyState
              icon={<FiList className="w-10 h-10" />}
              title="Tu lista está vacía"
              description="Agregá animes a tu lista para ver estadísticas detalladas."
              action={
                <Link
                  href="/animes"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-body-sm font-medium bg-accent-primary text-text-light hover:bg-accent-primary-hover transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/50"
                >
                  Explorar animes
                </Link>
              }
            />
          )}
        </>
      )}
    </div>
  );
}

function Panel({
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

function KpiCard({ label, value, note }: { label: string; value: number; note?: string }) {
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
