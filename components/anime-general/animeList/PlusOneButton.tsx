"use client";
import { useRef, useState } from "react";
import { FiPlus } from "react-icons/fi";
import type { EnrichedAnimeItem } from "@/actions/anime-list/getAnimeListEnriched";
import { getMyAnimeStatus } from "@/actions/anime-list/getMyAnimeStatus";
import { modifyAnimeToList } from "@/actions/anime-list/modifyAnimeToList";
import Button from "@/components/general-components/Button";
import type { ListStatusUpdate } from "@/types/anime/Anime";
import { nextEpisodeUpdate } from "@/utils/nextEpisodeUpdate";

interface Props {
  anime: EnrichedAnimeItem;
  onChange: (id: number, changes: Partial<EnrichedAnimeItem>) => void;
}

async function saveNextEpisode(anime: EnrichedAnimeItem): Promise<ListStatusUpdate> {
  let update = nextEpisodeUpdate(anime);
  if (update?.rewatching === false) {
    const saved = await getMyAnimeStatus(anime.id);
    if (!saved?.status) throw new Error("rewatch count unavailable");
    update = nextEpisodeUpdate(anime, saved.timesRewatched);
  }
  if (!update || !(await modifyAnimeToList(anime.id, update))) throw new Error("modify failed");
  return update;
}

export default function PlusOneButton({ anime, onChange }: Props) {
  const busy = useRef(false);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  if (!nextEpisodeUpdate(anime)) return null;

  const handleClick = async () => {
    if (busy.current) return;
    busy.current = true;
    setSaving(true);
    setFailed(false);
    try {
      const update = await saveNextEpisode(anime);
      onChange(anime.id, {
        episodesWatched: update.numEpisodes,
        status: update.status ?? anime.status,
        isRewatching: update.rewatching ?? anime.isRewatching,
      });
    } catch (error) {
      console.error("Fallo al sumar un episodio:", error);
      setFailed(true);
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
      {failed && <p role="alert" className="mt-2 text-caption text-status-error">No se pudo guardar. Intentá de nuevo.</p>}
    </div>
  );
}
