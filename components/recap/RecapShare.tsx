"use client";

import { useEffect, useState } from "react";
import { FiDownload, FiShare2 } from "react-icons/fi";
import Button from "@/components/general-components/Button";

/** Loads the image as soon as the slide is reached: sharing must happen right after the tap. */
export default function RecapShare({ year, active, summary, onEdit }: {
  year: number;
  active: boolean;
  summary: string;
  onEdit: () => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [error, setError] = useState(false);
  const name = `anitrack-recap-${year}.jpg`;

  useEffect(() => {
    if (!active || file || failed) return;
    const controller = new AbortController();
    fetch(`/recap/${year}/imagen`, { cache: "no-store", signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Error status: ${response.status}`);
        return response.blob();
      })
      .then((blob) => {
        if (controller.signal.aborted) return;
        setFile(new File([blob], name, { type: "image/jpeg" }));
        setUrl(URL.createObjectURL(blob));
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [active, file, failed, year, name]);

  useEffect(() => () => {
    if (url) URL.revokeObjectURL(url);
  }, [url]);

  const canShare = file !== null && typeof navigator !== "undefined" && Boolean(navigator.canShare?.({ files: [file] }));

  const share = async () => {
    if (!file) return;
    setError(false);
    try {
      await navigator.share({ files: [file] });
    } catch (reason) {
      if ((reason as Error).name !== "AbortError") setError(true);
    }
  };

  return (
    <div className="grid items-center gap-5 sm:gap-8 sm:grid-cols-[auto_1fr] lg:gap-14">
      <div className="relative aspect-[9/16] h-[min(40dvh,640px)] sm:h-[min(62dvh,640px)] overflow-hidden rounded-2xl border border-border-default bg-bg-tertiary">
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element -- blob made for this visit
          <img src={url} alt={summary} className="h-full w-full object-cover" />
        ) : (
          <p role="status" className="flex h-full items-center justify-center p-6 text-center text-body-sm text-text-secondary">
            {failed ? "No se pudo armar la imagen." : "Armando tu imagen…"}
          </p>
        )}
      </div>
      <div className="flex max-w-md flex-col items-start gap-3 sm:gap-5">
        <h2 className="text-display-lg">Compartí tu {year}</h2>
        <p className="text-body-md text-text-secondary">Tu recap es privado: los demás solo ven la imagen si se la mandás.</p>
        <div className="flex flex-wrap items-center gap-3">
          {canShare && <Button size="lg" leftIcon={<FiShare2 />} onClick={share}>Compartir</Button>}
          {url && (
            <a
              href={url}
              download={name}
              className="inline-flex h-12 items-center gap-2.5 rounded-lg border border-border-default bg-bg-tertiary px-6 text-body-md font-medium text-text-primary transition-colors duration-fast hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/60"
            >
              <FiDownload className="h-5 w-5" aria-hidden="true" />
              Descargar imagen
            </a>
          )}
          {failed && <Button size="lg" onClick={() => setFailed(false)}>Reintentar</Button>}
        </div>
        {error && <p role="alert" className="text-body-sm text-status-error">No se pudo compartir. Probá descargarla.</p>}
        <p className="text-body-sm text-text-secondary">
          ¿Falta o sobra algo?{" "}
          <button type="button" onClick={onEdit} className="cursor-pointer rounded text-accent-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/60">
            Cambiar mis animes
          </button>
        </p>
      </div>
    </div>
  );
}
