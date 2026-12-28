"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase, Comic, STATUTS } from "@/lib/supabase";
import { qr, downloadLabel } from "@/lib/label";
import EditForm from "@/components/EditForm";

export default function Fiche() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [c, setC] = useState<Comic | null>(null), [code, setCode] = useState(""), [admin, setAdmin] = useState(false), [msg, setMsg] = useState("Chargement…");
  useEffect(() => {
    supabase.from("comics").select("*").eq("id", id).single().then(({ data }) => { setC(data); setMsg(data ? "" : "BD introuvable."); });
    supabase.auth.getSession().then(({ data }) => setAdmin(!!data.session));
    qr(id).then(setCode);
  }, [id]);
  if (!c) return <p>{msg}</p>;
  async function update(patch: Partial<Comic>) {
    const { error } = await supabase.from("comics").update(patch).eq("id", id).select().single();
    setMsg(error ? "Modification impossible." : "Modification enregistrée.");
    if (!error) setC({ ...c!, ...patch });
  }
  const name = `${c.series}${c.volume != null ? ` - T.${c.volume}` : ""}`;
  const rows = [["Titre", c.title], ["Scénario", c.writer], ["Dessin", c.artist], ["Éditeur", c.publisher], ["Année", c.year], ["ISBN", c.isbn], ["Emplacement", c.location], ["Statut", c.status], ["Notes", c.notes]];
  return (<main className="space-y-4">
    {c.cover_url && <img src={c.cover_url} alt={`Couverture de ${name}`} className="panel mx-auto max-h-[70vh]" />}
    <h1 className="text-2xl font-black">{name}</h1>
    <dl className="panel p-3">{rows.map(([k, v]) => v ? <div key={String(k)} className="flex gap-2 py-1"><dt className="w-28 font-bold">{k}</dt><dd>{v}</dd></div> : null)}</dl>
    {admin && <>
      <div className="grid grid-cols-3 gap-2">{STATUTS.map(s => <button key={s} className={`btn ${c.status === s ? "btn-main" : ""}`} onClick={() => update({ status: s })}>{s}</button>)}</div>
      <input key={c.location} className="field" aria-label="Emplacement" defaultValue={c.location} onBlur={e => e.target.value !== c.location && update({ location: e.target.value })} />
      <details className="panel p-3"><summary className="font-bold">Modifier la fiche</summary><EditForm comic={c} onSave={update} /></details>
      <button className="underline" onClick={async e => {
        const b = e.currentTarget;
        if (!b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "Toucher encore pour supprimer"; return; }
        const { error } = await supabase.from("comics").delete().eq("id", id);
        error ? setMsg("Suppression impossible.") : router.push("/");
      }}>Supprimer cette BD</button>
    </>}
    <p role="status">{msg}</p>
    <img src={code} alt="QR code de la fiche" className="mx-auto w-48" />
    <button className="btn w-full" onClick={() => downloadLabel(id, name)}>Télécharger l’étiquette</button>
  </main>);
}
