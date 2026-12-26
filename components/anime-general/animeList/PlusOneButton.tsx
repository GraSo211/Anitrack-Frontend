"use client";
import { useRef, useState } from "react";
import { FiPlus } from "react-icons/fi";
import type { EnrichedAnimeItem } from "@/actions/anime-list/getAnimeListEnriched";
import { getMyAnimeStatus } from "@/actions/anime-list/getMyAnimeStatus";
import { modifyAnimeToList } from "@/actions/anime-list/modifyAnimeToList";
import Button from "@/components/general-components/Button";
import { withAutoDates } from "@/utils/autoDates";
import { markListChanged } from "@/utils/listFreshness";
import { nextEpisodeUpdate } from "@/utils/nextEpisodeUpdate";

interface Props {
  anime: EnrichedAnimeItem;
  onChange: (id: number, changes: Partial<EnrichedAnimeItem>) => void;
}

const REMOVED = "Ya no está en tu lista. Recargá la página.";
const SAVE_ERROR = "No se pudo guardar. Intentá de nuevo.";

export default function PlusOneButton({ anime, onChange }: Props) {
  const busy = useRef(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!nextEpisodeUpdate(anime)) return null;

  const handleClick = async () => {
    if (busy.current) return;
    busy.current = true;
    setSaving(true);
    setError(null);
    try {
      const saved = await getMyAnimeStatus(anime.id);
      if (!saved) throw new Error("status unavailable");
      if (!saved.status) {
        setError(REMOVED);
        return;
      }
      const current = {
        status: saved.status,
        score: saved.score,
        episodesWatched: saved.numEpisodes,
        isRewatching: saved.rewatching,
      };
      const update = nextEpisodeUpdate({ ...current, episodes: anime.episodes }, saved.timesRewatched);
      if (update) {
        if (!(await modifyAnimeToList(anime.id, withAutoDates(saved, update)))) throw new Error("modify failed");
        markListChanged();
      }
      onChange(anime.id, {
        ...current,
        status: update?.status ?? current.status,
        episodesWatched: update?.numEpisodes ?? current.episodesWatched,
        isRewatching: update?.rewatching ?? current.isRewatching,
      });
    } catch (cause) {
      console.error("Fallo al sumar un episodio:", cause);
      setError(SAVE_ERROR);
    } finally {
      busy.current = false;
      setSaving(false);
    }
  };

  return (
    <div className="px-3 pb-3">
      <Button
        variant="secondary"
        size="sm"
        fullWidth
        disabled={saving}
        aria-label={`Sumar un episodio a ${anime.title}`}
        leftIcon={<FiPlus className="h-4 w-4" aria-hidden="true" />}
        onClick={handleClick}
      >
        1 episodio
      </Button>
      {error && <p role="alert" className="mt-2 text-caption text-status-error">{error}</p>}
    </div>
  );
}
