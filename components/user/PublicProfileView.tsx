import Image from "next/image";
import { FiList, FiLock } from "react-icons/fi";
import EmptyState from "@/components/general-components/EmptyState";
import ProfileAnimeCard from "@/components/user/ProfileAnimeCard";
import { GenreBars, KpiCard, Panel, ScoreHistogram, StatusList } from "@/components/user/ProfileCharts";
import type { PublicProfile, PublicTitle } from "@/types/user/PublicProfile";
import { GAMES, formatPoints } from "@/utils/games/games";
import { humanizedDays, scoreMode, statusDistribution } from "@/utils/profileStats";

const PLACEHOLDER = "/coverImagePlaceholder.png";

const progress = ({ episodesWatched, episodes }: PublicTitle) => `${episodesWatched} / ${episodes || "?"} ep`;

export default function PublicProfileView({ profile: { username, picture, list, games } }: { profile: PublicProfile }) {
  return (
    <div className="container flex flex-col gap-10 py-12 text-text-primary">
      <header className="flex items-center gap-5">
        <Image
          src={picture ?? PLACEHOLDER}
          alt=""
          width={96}
          height={96}
          className="h-20 w-20 shrink-0 rounded-2xl border border-border-default object-cover md:h-24 md:w-24"
        />
        <div className="min-w-0">
          <h1 className="text-display-md break-words">{username}</h1>
          <p className="mt-1 text-body-md text-text-secondary">Perfil de anime</p>
        </div>
      </header>

      {!list && (
        <EmptyState
          icon={<FiLock className="h-10 w-10" />}
          title="Lista privada"
          description={`La lista de ${username} en MyAnimeList es privada, así que no podemos mostrar sus animes.`}
        />
      )}
      {list && list.statistics.numTotal === 0 && (
        <EmptyState icon={<FiList className="h-10 w-10" />} title="Todavía no hay animes" description={`La lista de ${username} está vacía.`} />
      )}
      {list && list.statistics.numTotal > 0 && <ListPanels list={list} />}

      {games && (
        <Panel title="Juegos diarios" subtitle={games.streak > 0 ? `Racha de ${games.streak} ${games.streak === 1 ? "día" : "días"}` : undefined}>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {games.results.map(({ game, played, best }) => (
              <li key={game}>
                <p className="text-body-sm text-text-secondary">{GAMES[game].name}</p>
                <p className="mt-1 font-mono text-heading-md tabular-nums">{formatPoints(best)}</p>
                <p className="mt-1 text-caption text-text-tertiary">
                  Mejor puntaje · {played} {played === 1 ? "partida" : "partidas"}
                </p>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}

function ListPanels({ list }: { list: NonNullable<PublicProfile["list"]> }) {
  const { statistics: stats, scores, genres, favorites, topRated, watching } = list;
  const histogram = scores.map((count, i) => ({ score: i + 1, count }));
  const mode = scoreMode(histogram);

  return (
    <>
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Resumen">
        <KpiCard label="Animes en lista" value={stats.numTotal} />
        <KpiCard label="Episodios vistos" value={stats.episodesWatched} />
        <KpiCard label="Días de anime" value={stats.daysWatched} note={humanizedDays(stats.daysWatched)} />
        <KpiCard label="Nota media" value={stats.meanScore} />
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          {favorites.length > 0 ? (
            <Showcase title="Favoritos" items={favorites} />
          ) : (
            topRated.length > 0 && <Showcase title="Mejor puntuados" items={topRated} />
          )}
          {watching.length > 0 && <Showcase title="Viendo ahora" items={watching} note={progress} />}
          {mode && (
            <Panel title="Distribución de notas" subtitle={`La nota que más pone es ${mode}`}>
              <ScoreHistogram histogram={histogram} mode={mode} />
            </Panel>
          )}
        </div>
        <aside className="flex flex-col gap-6">
          <Panel title="Estado de la lista">
            <StatusList items={statusDistribution(stats)} />
          </Panel>
          {genres.length > 0 && (
            <Panel title="Gustos" subtitle="Porcentaje de la lista con cada género">
              <GenreBars genres={genres} />
            </Panel>
          )}
        </aside>
      </div>
    </>
  );
}

function Showcase({ title, items, note }: { title: string; items: PublicTitle[]; note?: (item: PublicTitle) => string }) {
  return (
    <Panel title={title}>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
        {items.map((item) => (
          <ProfileAnimeCard key={item.id} anime={{ ...item, cover: item.cover ?? PLACEHOLDER }} note={note?.(item)} />
        ))}
      </div>
    </Panel>
  );
}
