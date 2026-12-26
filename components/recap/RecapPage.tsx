"use client";

import { useState } from "react";
import { saveRecap } from "@/actions/user/recap";
import { FiList } from "react-icons/fi";
import Button from "@/components/general-components/Button";
import EmptyState from "@/components/general-components/EmptyState";
import RecapPicker from "@/components/recap/RecapPicker";
import RecapStory from "@/components/recap/RecapStory";
import type { RecapView } from "@/types/user/Recap";

export default function RecapPage({ view: initial }: { view: RecapView }) {
  const [view, setView] = useState(initial);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);

  const save = async (animeIds: number[]) => {
    setSaving(true);
    setError(false);
    try {
      setView(await saveRecap(view.year, animeIds));
      setEditing(false);
      window.scrollTo?.(0, 0);
    } catch {
      setError(true);
    } finally {
      setSaving(false);
    }
  };

  if (!view.recap && !editing) {
    const hasOptions = view.options.length > 0;
    return (
      <div className="container py-16">
        <EmptyState
          icon={<FiList className="h-10 w-10" />}
          title={`No encontramos animes de ${view.year}`}
          description={hasOptions ? "Ninguno de tus completados tiene fecha de ese año. Podés elegirlos a mano." : "Marcá al menos un anime como completado en tu lista y volvé a entrar."}
          action={hasOptions ? <Button size="sm" onClick={() => setEditing(true)}>Elegir animes</Button> : undefined}
        />
      </div>
    );
  }

  if (view.recap && !editing) return <RecapStory view={view} recap={view.recap} onEdit={() => setEditing(true)} />;

  return (
    <RecapPicker
      year={view.year}
      options={view.options}
      saving={saving}
      failed={error}
      onSave={save}
      onCancel={() => {
        setError(false);
        setEditing(false);
      }}
    />
  );
}
