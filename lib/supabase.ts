import { createClient } from "@supabase/supabase-js";
export const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
export const STATUTS = ["En rayon", "Prêté", "À vendre"] as const;
export type Comic = {
  id: string; isbn: string | null; series: string; volume: number | null; title: string;
  writer: string | null; artist: string | null; publisher: string | null; year: number | null;
  cover_url: string | null; location: string; status: string; notes: string | null;
};
