"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { EnrichedAnimeItem } from "@/actions/anime-list/getAnimeListEnriched";
import Button from "@/components/general-components/Button";
import FavoritesPicker from "@/components/user/FavoritesPicker";
import type { ShareSettings } from "@/types/user/PublicProfile";

const request = (init?: RequestInit) =>
  fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/profile`, { credentials: "include", ...init }).then((response) => {
    if (!response.ok) throw new Error(`Error status: ${response.status}`);
    return response;
  });

/** Lets the owner publish their profile at /u/{username}. Off until they turn it on. */
export default function ShareProfile({ animeList }: { animeList: EnrichedAnimeItem[] | null }) {
  const [settings, setSettings] = useState<ShareSettings | null>(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    request()
      .then((response) => response.json())
      .then((loaded: ShareSettings) => active && setSettings(loaded))
      .catch(() => active && setError("No pudimos leer si tu perfil está compartido. Recargá la página para reintentar."));
    return () => {
      active = false;
    };
  }, []);

  const save = async (enabled: boolean, showGames: boolean, favorites?: number[]) => {
    if (!settings) return;
    setSaving(true);
    setError(null);
    setCopied(null);
    try {
      if (enabled) {
        const response = await request({
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ showGames, favorites }),
        });
        setSettings(await response.json());
        if (favorites) setEditing(false);
      } else {
        await request({ method: "DELETE" });
        setSettings({ ...settings, enabled: false, favorites: [] });
        setEditing(false);
      }
    } catch {
      setError("No se pudo guardar. Intentá de nuevo.");
    } finally {
      setSaving(false);
    }
  };

  const path = `/u/${settings?.username}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${path}`);
      setCopied("Enlace copiado");
    } catch {
      setCopied("No se pudo copiar");
    }
  };

  return (
    <section className="rounded-2xl border border-border-default bg-bg-secondary p-5 md:p-6" aria-label="Perfil público">
      {settings && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Switch label="Compartir mi perfil" checked={settings.enabled} disabled={saving} onChange={(on) => save(on, settings.showGames)} />
            {settings.enabled && (
              <Switch label="Mostrar mis juegos" checked={settings.showGames} disabled={saving} onChange={(on) => save(true, on)} />
            )}
          </div>
          <p className="text-body-sm text-text-secondary">
            {settings.enabled
              ? "Cualquiera con el enlace puede ver tus estadísticas, favoritos y lo que estás viendo. No aparece en buscadores."
              : "Creá una página con tus estadísticas y favoritos para pasarle a quien quieras. Tu lista de MyAnimeList tiene que ser pública."}
          </p>
          {settings.enabled && (
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="secondary" size="sm" onClick={copy}>Copiar enlace</Button>
              {animeList && animeList.length > 0 && !editing && (
                <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>Elegir favoritos</Button>
              )}
              <Link
                href={path}
                className="rounded-md text-body-sm text-accent-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/60"
              >
                Ver mi perfil público
              </Link>
              <span role="status" className="text-caption text-text-secondary">{copied}</span>
            </div>
          )}
          {settings.enabled && editing && animeList && (
            <FavoritesPicker
              animeList={animeList}
              favorites={settings.favorites}
              saving={saving}
              onSave={(favorites) => save(true, settings.showGames, favorites)}
              onCancel={() => setEditing(false)}
            />
          )}
        </div>
      )}
      {!settings && !error && <p className="text-body-sm text-text-tertiary">Cargando…</p>}
      {error && <p role="alert" className="mt-2 text-body-sm text-status-error first:mt-0">{error}</p>}
    </section>
  );
}

function Switch({ label, checked, disabled, onChange }: {
  label: string;
  checked: boolean;
  disabled: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex cursor-pointer items-center gap-2 rounded-md text-body-sm text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/50 disabled:opacity-60"
    >
      <span className={`relative h-5 w-9 rounded-full border border-border-default transition-colors duration-fast ${checked ? "bg-accent-primary" : "bg-bg-tertiary"}`}>
        <span className={`absolute left-0.5 top-0.5 h-3.5 w-3.5 rounded-full bg-surface-light transition-transform duration-fast ${checked ? "translate-x-4" : "translate-x-0"}`} />
      </span>
      {label}
    </button>
  );
}
