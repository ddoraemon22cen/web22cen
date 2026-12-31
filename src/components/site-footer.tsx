import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="container-page flex flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-900">Web22cen</p>
          <p className="mt-1 text-sm text-slate-500">
            Situs dan CMS mandiri. Tulis, unggah, terbitkan.
          </p>
        </div>
        <nav className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
          <Link href="/" className="hover:text-brand-600">
            Beranda
          </Link>
          <Link href="/blog" className="hover:text-brand-600">
            Artikel
          </Link>
          <Link href="/tentang" className="hover:text-brand-600">
            Tentang
          </Link>
          <Link href="/admin" className="hover:text-brand-600">
            CMS
          </Link>
        </nav>
      </div>
      <div className="border-t border-slate-100 py-4">
        <p className="container-page text-xs text-slate-400">
          © {new Date().getFullYear()} Web22cen. Dibangun dengan Next.js, TypeScript, dan PostgreSQL.
        </p>
      </div>
    </footer>
  );
}
