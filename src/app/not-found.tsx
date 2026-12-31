import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-50">
      <SiteHeader />
      <main className="container-page grid min-h-[60vh] place-items-center py-16">
        <div className="max-w-md text-center">
          <p className="text-6xl font-black text-brand-200">404</p>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">Halaman tidak ditemukan</h1>
          <p className="mt-2 text-slate-600">
            Alamat yang Anda buka tidak tersedia. Mungkin artikel sudah dihapus atau belum terbit.
          </p>
          <Link href="/" className="btn-primary mt-6">
            Kembali ke beranda
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
