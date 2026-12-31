import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { formatDate, readingTime } from "@/lib/utils";
import { stripHtml } from "@/lib/sanitize";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "Web22cen: Situs dan CMS Mandiri",
  description:
    "Web22cen adalah situs pribadi dengan CMS mandiri. Tulis artikel, unggah gambar, dan terbitkan dari browser di ponsel maupun desktop.",
};

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [posts, categories, mediaCount] = await Promise.all([
    prisma.post.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { publishedAt: "desc" },
      take: 6,
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        content: true,
        coverImage: true,
        publishedAt: true,
        views: true,
        category: { select: { name: true, slug: true } },
      },
    }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { posts: true } } },
    }),
    prisma.media.count(),
  ]);

  const [featured, ...rest] = posts;

  return (
    <div className="min-h-screen bg-slate-50">
      <SiteHeader />

      <main>
        <section className="border-b border-slate-200 bg-white">
          <div className="container-page py-14 sm:py-20">
            <p className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
              CMS mandiri · Tulis dari mana saja
            </p>
            <h1 className="mt-5 max-w-3xl text-4xl font-black tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Situs pribadi Anda, dikelola sendiri lewat CMS di browser.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
              Unggah artikel, gambar, dan kategori tanpa menyentuh kode. Tampilan responsif
              berjalan mulus di ponsel, tablet, dan desktop.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/admin" className="btn-primary">
                Buka CMS
              </Link>
              <Link href="/blog" className="btn-ghost">
                Lihat artikel
              </Link>
            </div>

            <dl className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                { label: "Artikel terbit", value: posts.length },
                { label: "Kategori", value: categories.length },
                { label: "Media tersimpan", value: mediaCount },
                { label: "Total pembaca", value: posts.reduce((a, p) => a + p.views, 0) },
              ].map((stat) => (
                <div key={stat.label} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    {stat.label}
                  </dt>
                  <dd className="mt-1 text-2xl font-bold text-slate-900">{stat.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {featured && (
          <section className="container-page py-10 sm:py-14">
            <div className="mb-5 flex items-end justify-between gap-4">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">Artikel terbaru</h2>
              <Link href="/blog" className="text-sm font-semibold text-brand-600 hover:text-brand-800">
                Semua artikel →
              </Link>
            </div>

            <article className="grid gap-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 sm:p-6">
              <Link
                href={`/blog/${featured.slug}`}
                className="relative block aspect-[16/10] overflow-hidden rounded-xl bg-slate-100"
              >
                {featured.coverImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={featured.coverImage}
                    alt={featured.title}
                    className="h-full w-full object-cover transition duration-300 hover:scale-[1.02]"
                  />
                ) : (
                  <div className="grid h-full place-items-center bg-gradient-to-br from-brand-100 to-brand-50 text-4xl font-black text-brand-300">
                    W
                  </div>
                )}
              </Link>
              <div className="flex flex-col justify-center">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  {featured.category && (
                    <span className="rounded-full bg-brand-50 px-2.5 py-1 font-semibold text-brand-700">
                      {featured.category.name}
                    </span>
                  )}
                  <span>{formatDate(featured.publishedAt)}</span>
                  <span>·</span>
                  <span>{readingTime(featured.content)}</span>
                </div>
                <h3 className="mt-3 text-2xl font-bold leading-snug text-slate-900 sm:text-3xl">
                  <Link href={`/blog/${featured.slug}`} className="hover:text-brand-600">
                    {featured.title}
                  </Link>
                </h3>
                <p className="mt-3 line-clamp-3 text-slate-600">
                  {featured.excerpt || stripHtml(featured.content, 200)}
                </p>
                <Link href={`/blog/${featured.slug}`} className="btn-ghost mt-5 self-start">
                  Baca selengkapnya
                </Link>
              </div>
            </article>
          </section>
        )}

        {rest.length > 0 && (
          <section className="container-page pb-14">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {rest.slice(0, 3).map((post) => (
                <article
                  key={post.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
                >
                  <Link href={`/blog/${post.slug}`} className="block aspect-[16/9] bg-slate-100">
                    {post.coverImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={post.coverImage}
                        alt={post.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="grid h-full place-items-center bg-gradient-to-br from-slate-100 to-slate-50 text-3xl font-black text-slate-300">
                        W
                      </div>
                    )}
                  </Link>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      {post.category && (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 font-semibold text-slate-600">
                          {post.category.name}
                        </span>
                      )}
                      <span>{formatDate(post.publishedAt)}</span>
                    </div>
                    <h3 className="mt-2 text-lg font-bold leading-snug text-slate-900">
                      <Link href={`/blog/${post.slug}`} className="hover:text-brand-600">
                        {post.title}
                      </Link>
                    </h3>
                    <p className="mt-2 line-clamp-3 text-sm text-slate-600">
                      {post.excerpt || stripHtml(post.content, 140)}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {posts.length === 0 && (
          <section className="container-page py-16">
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <h2 className="text-xl font-bold text-slate-900">Belum ada artikel terbit</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
                Masuk ke CMS, buat artikel pertama, lalu terbitkan. Artikel akan muncul di sini
                secara otomatis.
              </p>
              <Link href="/admin" className="btn-primary mt-5">
                Mulai menulis
              </Link>
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
