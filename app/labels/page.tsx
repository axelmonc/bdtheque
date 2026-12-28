"use client";
import { useEffect, useState } from "react";
import { supabase, Comic } from "@/lib/supabase";
import { qr } from "@/lib/label";

export default function Labels() {
  const [list, setList] = useState<Comic[]>([]), [codes, setCodes] = useState<Record<string, string>>({}), [sel, setSel] = useState<string[]>([]);
  useEffect(() => { supabase.from("comics").select("*").order("created_at", { ascending: false }).limit(500).then(({ data }) => setList(data ?? [])); }, []);
  async function toggle(id: string) {
    if (!codes[id]) { const u = await qr(id); setCodes(p => ({ ...p, [id]: u })); }
    setSel(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);
  }
  const name = (c: Comic) => `${c.series || c.title}${c.volume != null ? ` - T.${c.volume}` : ""}`;
  return (<main>
    <div className="print:hidden">
      <button className="btn btn-main mb-3 w-full" disabled={!sel.length} onClick={() => window.print()}>Imprimer {sel.length} étiquette(s)</button>
      {list.map(c => <label key={c.id} className="panel mb-2 flex min-h-12 items-center gap-3 px-3"><input type="checkbox" className="size-6" checked={sel.includes(c.id)} onChange={() => toggle(c.id)} />{name(c)}</label>)}
    </div>
    <div className="hidden grid-cols-4 gap-3 print:grid">{list.filter(c => sel.includes(c.id)).map(c =>
      <figure key={c.id} className="break-inside-avoid border border-dashed p-1 text-center text-xs"><img src={codes[c.id]} alt="" /><figcaption>{name(c)}</figcaption></figure>)}</div>
  </main>);
}
