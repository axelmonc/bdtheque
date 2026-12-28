"use client";
import { useState } from "react";
import { Comic } from "@/lib/supabase";

const FIELDS = [["series", "Série"], ["volume", "Tome"], ["title", "Titre"], ["writer", "Scénariste"], ["artist", "Dessinateur"], ["publisher", "Éditeur"], ["year", "Année"], ["isbn", "ISBN"], ["notes", "Notes"]] as const;

export default function EditForm({ comic, onSave }: { comic: Comic; onSave: (p: Partial<Comic>) => void }) {
  const [f, setF] = useState<Record<string, string>>(() => Object.fromEntries(FIELDS.map(([k]) => [k, String(comic[k] ?? "")])));
  return (<form className="space-y-2" onSubmit={e => {
    e.preventDefault();
    onSave({ ...f, volume: f.volume ? parseInt(f.volume) : null, year: f.year ? parseInt(f.year) : null });
  }}>
    {FIELDS.map(([k, label]) => <label key={k} className="block">{label}
      <input className="field" inputMode={k === "volume" || k === "year" ? "numeric" : undefined} value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} /></label>)}
    <button className="btn btn-main w-full">Enregistrer les modifications</button>
  </form>);
}
