"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase, Comic, STATUTS } from "@/lib/supabase";
import Scanner from "@/components/Scanner";

export default function Home() {
  const [list, setList] = useState<Comic[]>([]);
  const [q, setQ] = useState(""), [status, setStatus] = useState(""), [serie, setSerie] = useState("");
  const [scan, setScan] = useState(false), [msg, setMsg] = useState("Chargement…");
  const router = useRouter();
  useEffect(() => { (async () => {
    const all: Comic[] = [];
    for (let i = 0; ; i += 1000) {
      const { data, error } = await supabase.from("comics").select("*").order("series").order("volume").order("id").range(i, i + 999);
      if (error) return setMsg("Impossible de charger la collection.");
      all.push(...data); if (data.length < 1000) break;
    }
    setList(all); setMsg("");
  })(); }, []);
  const norm = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
  const shown = list.filter(c => (!status || c.status === status) && (!serie || c.series === serie) &&
    norm([c.series, c.title, c.writer, c.artist, c.location].join(" ")).includes(norm(q)));
  function save(name: string, text: string) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text])); a.download = name; a.click();
  }
  function csv() {
    const keys = Object.keys(list[0] ?? {}) as (keyof Comic)[];
    const cell = (v: unknown) => `"${String(v ?? "").replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
    save("bd.csv", "\uFEFF" + [keys.join(";"), ...list.map(c => keys.map(k => cell(c[k])).join(";"))].join("\n"));
  }
  return (<main className="space-y-3">
    <div className="grid grid-cols-2 gap-3">
      <Link href="/add" className="btn btn-main">+ Ajouter une BD</Link>
      <button className="btn" onClick={() => setScan(!scan)}>{scan ? "Fermer" : "Scanner un QR"}</button>
    </div>
    {scan && <Scanner onError={setMsg} onRead={t => {
      const id = t.match(/\/b\/([0-9a-f-]{36})/i)?.[1];
      setScan(false); id ? router.push(`/b/${id}`) : setMsg("Ce code n'est pas une étiquette BD.");
    }} />}
    <input className="field" placeholder="Série, titre, auteur, emplacement" value={q} onChange={e => setQ(e.target.value)} />
    <div className="grid grid-cols-2 gap-3">
      <select className="field" value={status} onChange={e => setStatus(e.target.value)}><option value="">Tous les statuts</option>{STATUTS.map(s => <option key={s}>{s}</option>)}</select>
      <select className="field" value={serie} onChange={e => setSerie(e.target.value)}><option value="">Toutes les séries</option>{[...new Set(list.map(c => c.series))].filter(Boolean).map(s => <option key={s}>{s}</option>)}</select>
    </div>
    <p role="status">{msg || `${shown.length} BD`}</p>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{shown.map(c => (
      <Link key={c.id} href={`/b/${c.id}`} className="panel p-2">
        {c.cover_url ? <img src={c.cover_url} alt="" loading="lazy" className="aspect-[3/4] w-full object-cover" /> : <div className="aspect-[3/4] bg-slate-200" />}
        <b className="block">{c.series}{c.volume != null && ` T.${c.volume}`}</b><span className="text-sm">{c.title}</span>
      </Link>))}</div>
    <div className="flex gap-3">
      <button className="btn" onClick={csv}>Exporter en CSV</button>
      <button className="btn" onClick={() => save("bd.json", JSON.stringify(list, null, 2))}>Exporter en JSON</button>
    </div>
  </main>);
}
