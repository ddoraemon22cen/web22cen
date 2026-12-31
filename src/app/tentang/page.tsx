import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "Tentang",
  description: "Tentang Web22cen: situs pribadi dengan CMS mandiri.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <SiteHeader />
      <main className="container-page py-10 sm:py-14">
        <article className="mx-auto max-w-3xl">
          <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
            Tentang Web22cen
          </h1>
          <div className="article-body mt-6">
            <p>
              Web22cen adalah situs pribadi dengan sistem manajemen konten (CMS) mandiri.
              Semua artikel, gambar, dan kategori dikelola langsung dari browser lewat panel admin,
              tanpa perlu menyunting kode.
            </p>
            <p>
              Situs ini dibangun dengan Next.js dan TypeScript untuk tampilan yang cepat dan ramah
              mesin pencari, serta PostgreSQL sebagai basis data. Tampilan responsif memastikan
              halaman nyaman dibaca di ponsel, tablet, dan desktop.
            </p>
            <h2>Fitur CMS</h2>
            <ul>
              <li>Menulis artikel dengan editor kaya (judul, daftar, tautan, gambar).</li>
              <li>Mengunggah gambar dan PDF langsung ke server.</li>
              <li>Status draf atau terbit, dengan slug otomatis.</li>
              <li>Kategori dan pencarian artikel.</li>
              <li>Statistik kunjungan sederhana per artikel.</li>
            </ul>
          </div>
          <Link href="/admin" className="btn-primary mt-8">
            Buka CMS
          </Link>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
