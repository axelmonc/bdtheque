import "./globals.css";
import Link from "next/link";
export const metadata = { title: "La BDthèque", manifest: "/manifest.json" };
export const viewport = { themeColor: "#ffd23f" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (<html lang="fr"><body className="mx-auto max-w-4xl p-4">
    <header className="mb-4 flex justify-between print:hidden">
      <Link href="/" className="panel bg-caption! px-3 py-1 text-xl font-black">La BDthèque</Link>
      <Link href="/labels" className="self-center underline">Étiquettes</Link>
    </header>{children}</body></html>);
}
