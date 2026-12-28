export async function lookupIsbn(isbn: string) {
    const g = await fetch(`https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}&key=${process.env.NEXT_PUBLIC_GOOGLE_BOOKS_KEY}`).then(r => r.json()).catch(() => null);
  const v = g?.items?.[0]?.volumeInfo;
  if (v) return { ...splitTitle(v.title, v.subtitle), writer: v.authors?.join(", "), publisher: v.publisher,
    year: parseInt(v.publishedDate) || null, cover_url: v.imageLinks?.thumbnail?.replace("http:", "https:") };
  const o = await fetch(`https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`).then(r => r.json()).catch(() => null);
  const b = o?.[`ISBN:${isbn}`];
  if (!b) return null;
  return { ...splitTitle(b.title, b.subtitle), writer: b.authors?.map((a: { name: string }) => a.name).join(", "),
    publisher: b.publishers?.[0]?.name, year: Number(b.publish_date?.match(/\d{4}/)?.[0]) || null, cover_url: b.cover?.large };
}

// Découpe "Série, tome 3 : Titre" ou "Série - T03 - Titre"
export function splitTitle(full: string, subtitle?: string) {
  const text = subtitle ? `${full} : ${subtitle}` : full;
  const m = text.match(/^(.+?)[\s,.:(\-–]+(?:tome|vol(?:ume)?\.?|t\.?)\s*(\d{1,3})\b\)?[\s,.:\-–]*(.*)$/i);
  return m ? { series: m[1].trim(), volume: Number(m[2]), title: m[3].trim() || m[1].trim() } : { title: text };
}
