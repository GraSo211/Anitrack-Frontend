"use client";

import { useState } from "react";
import { saveRecap } from "@/actions/user/recap";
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

  if (view.recap && !editing) return <RecapStory view={view} recap={view.recap} onEdit={() => setEditing(true)} />;

  return (
    <RecapPicker
      year={view.year}
      options={view.options}
      saving={saving}
      failed={error}
      onSave={save}
      onCancel={view.recap ? () => { setError(false); setEditing(false); } : undefined}
    />
  );
}
