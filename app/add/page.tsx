"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase, STATUTS } from "@/lib/supabase";
import { compress } from "@/lib/compress";
import { lookupIsbn } from "@/lib/isbn";
import Scanner from "@/components/Scanner";

const FIELDS = { series: "Série", volume: "Tome", title: "Titre", writer: "Scénariste", artist: "Dessinateur", publisher: "Éditeur", year: "Année", isbn: "ISBN", location: "Emplacement", notes: "Notes (EO, dédicace, état)" };
const EMPTY: Record<string, string> = { ...Object.fromEntries(Object.keys(FIELDS).map(k => [k, ""])), status: "En rayon", cover_url: "" };

export default function Add() {
  const [ok, setOk] = useState(false), [f, setF] = useState(EMPTY), [photo, setPhoto] = useState<Blob | null>(null);
  const [scan, setScan] = useState(false), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  const router = useRouter();
  useEffect(() => { supabase.auth.getSession().then(({ data }) => data.session ? setOk(true) : router.replace("/login")); }, [router]);
  const fill = (d: object) => setF(p => ({ ...p, ...Object.fromEntries(Object.entries(d).filter(([k, v]) => k in EMPTY && v != null && v !== "").map(([k, v]) => [k, String(v)])) }));

  async function onIsbn(code: string) {
    setScan(false); setBusy(true); setMsg("Recherche…"); fill({ isbn: code });
    const d = await lookupIsbn(code);
    if (d) fill(d);
    setMsg(d ? "Vérifiez la série et le tome." : "Code inconnu : prenez la couverture en photo ou saisissez à la main.");
    setBusy(false);
  }
  async function onPhoto(file?: File) {
    if (!file) return;
    try { setPhoto(await compress(file)); setMsg("Photo ajoutée. Complétez la fiche."); }
    catch { setMsg("Photo illisible. Reprenez-la."); }
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true);
    let cover_url = f.cover_url || null;
    if (photo) {
      const path = `${crypto.randomUUID()}.jpg`;
      const up = await supabase.storage.from("covers").upload(path, photo, { contentType: "image/jpeg" });
      if (up.error) { setMsg("Envoi de la photo impossible."); return setBusy(false); }
      cover_url = supabase.storage.from("covers").getPublicUrl(path).data.publicUrl;
    }
    const { data, error } = await supabase.from("comics").insert({ ...f, cover_url, volume: f.volume ? parseInt(f.volume) : null, year: f.year ? parseInt(f.year) : null }).select("id").single();
    if (error) { setMsg("Enregistrement impossible."); return setBusy(false); }
    router.push(`/b/${data.id}`);
  }
  if (!ok) return null;
  return (<main className="space-y-3">
    <button className="btn btn-main w-full" onClick={() => setScan(!scan)}>{scan ? "Fermer la caméra" : "Scanner le code-barres"}</button>
    {scan && <Scanner onRead={onIsbn} onError={setMsg} />}
    <label className="btn w-full">Photographier la couverture<input type="file" accept="image/*" capture="environment" className="sr-only" onChange={e => onPhoto(e.target.files?.[0])} /></label>
    <p role="status">{msg}</p>
    <form onSubmit={submit} className="space-y-3">
      {Object.entries(FIELDS).map(([k, label]) => <label key={k} className="block">{label}
        <input className="field" inputMode={k === "volume" || k === "year" ? "numeric" : undefined} value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} /></label>)}
      <select className="field" value={f.status} onChange={e => setF({ ...f, status: e.target.value })}>{STATUTS.map(s => <option key={s}>{s}</option>)}</select>
      <button className="btn btn-main w-full" disabled={busy}>Enregistrer la BD</button>
    </form>
  </main>);
}
