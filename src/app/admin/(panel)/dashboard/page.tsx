import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [posts, published, categories, mediaCount, viewsAgg, recent, top] = await Promise.all([
    prisma.post.count(),
    prisma.post.count({ where: { status: "PUBLISHED" } }),
    prisma.category.count(),
    prisma.media.count(),
    prisma.post.aggregate({ _sum: { views: true } }),
    prisma.post.findMany({
      orderBy: { updatedAt: "desc" },
      take: 5,
      select: { id: true, title: true, status: true, updatedAt: true },
    }),
    prisma.post.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { views: "desc" },
      take: 5,
      select: { id: true, title: true, slug: true, views: true },
    }),
  ]);

  const stats = [
    { label: "Total tulisan", value: posts },
    { label: "Terbit", value: published },
    { label: "Draf", value: posts - published },
    { label: "Media", value: mediaCount },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Ringkasan</h1>
          <p className="mt-1 text-sm text-slate-600">
            Kelola konten situs dari satu tempat.
          </p>
        </div>
        <Link href="/admin/posts/new" className="btn-primary">
          + Tulisan baru
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{s.label}</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{s.value}</p>
          </div>
        ))}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Total dibaca</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {(viewsAgg._sum.views ?? 0).toLocaleString("id-ID")}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">Konten terbaru</h2>
          {recent.length === 0 ? (
            <p className="mt-2 text-sm text-slate-600">Belum ada tulisan.</p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100">
              {recent.map((post) => (
                <li key={post.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <Link
                      href={`/admin/posts/${post.id}`}
                      className="block truncate text-sm font-semibold text-slate-800 hover:text-brand-600"
                    >
                      {post.title}
                    </Link>
                    <p className="text-xs text-slate-500">{formatDate(post.updatedAt)}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${
                      post.status === "PUBLISHED"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {post.status === "PUBLISHED" ? "Terbit" : "Draf"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">Paling banyak dibaca</h2>
          {top.length === 0 ? (
            <p className="mt-2 text-sm text-slate-600">Belum ada data kunjungan.</p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100">
              {top.map((post) => (
                <li key={post.id} className="flex items-center justify-between gap-3 py-3">
                  <Link
                    href={`/blog/${post.slug}`}
                    target="_blank"
                    className="min-w-0 truncate text-sm font-medium text-slate-800 hover:text-brand-600"
                  >
                    {post.title}
                  </Link>
                  <span className="shrink-0 text-xs font-semibold text-slate-500">
                    {post.views.toLocaleString("id-ID")}×
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">Pintasan</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href="/admin/posts/new" className="btn-primary">
            Tulis artikel
          </Link>
          <Link href="/admin/media" className="btn-ghost">
            Unggah media
          </Link>
          <Link href="/admin/categories" className="btn-ghost">
            Kelola kategori
          </Link>
          <Link href="/" target="_blank" className="btn-ghost">
            Lihat situs ↗
          </Link>
        </div>
      </section>
    </div>
  );
}
