import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDate, readingTime } from "@/lib/utils";
import { stripHtml } from "@/lib/sanitize";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "Artikel",
  description: "Semua artikel yang diterbitkan di Web22cen.",
};

export const dynamic = "force-dynamic";

const PER_PAGE = 9;

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const category = sp.category?.trim() ?? "";
  const page = Math.max(1, Number(sp.page ?? 1));

  const where: Record<string, unknown> = { status: "PUBLISHED" };
  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { excerpt: { contains: q, mode: "insensitive" } },
      { content: { contains: q, mode: "insensitive" } },
    ];
  }
  if (category) where.category = { slug: category };

  const [total, posts, categories] = await Promise.all([
    prisma.post.count({ where }),
    prisma.post.findMany({
      where,
      orderBy: { publishedAt: "desc" },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        content: true,
        coverImage: true,
        publishedAt: true,
        category: { select: { name: true, slug: true } },
      },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));

  const query = (extra: Record<string, string | number | undefined>) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    for (const [k, v] of Object.entries(extra)) {
      if (v !== undefined && v !== "") params.set(k, String(v));
    }
    const s = params.toString();
    return s ? `/blog?${s}` : "/blog";
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <SiteHeader />

      <main className="container-page py-10 sm:py-14">
        <header className="max-w-2xl">
          <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">Artikel</h1>
          <p className="mt-2 text-slate-600">
            {total > 0 ? `${total} artikel diterbitkan.` : "Belum ada artikel."}
          </p>
        </header>

        <form action="/blog" method="get" className="mt-6 flex flex-col gap-3 sm:flex-row">
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Cari artikel…"
            className="field sm:max-w-sm"
          />
          <select name="category" defaultValue={category} className="field sm:max-w-[200px]">
            <option value="">Semua kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
          <button type="submit" className="btn-primary">
            Cari
          </button>
        </form>

        {posts.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <h2 className="text-lg font-bold text-slate-900">Tidak ada hasil</h2>
            <p className="mt-2 text-sm text-slate-600">
              Coba kata kunci lain atau pilih kategori berbeda.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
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
                      loading="lazy"
                    />
                  ) : (
                    <div className="grid h-full place-items-center bg-gradient-to-br from-brand-100 to-brand-50 text-3xl font-black text-brand-300">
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
                  <h2 className="mt-2 text-lg font-bold leading-snug text-slate-900">
                    <Link href={`/blog/${post.slug}`} className="hover:text-brand-600">
                      {post.title}
                    </Link>
                  </h2>
                  <p className="mt-2 line-clamp-3 text-sm text-slate-600">
                    {post.excerpt || stripHtml(post.content, 140)}
                  </p>
                  <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                    <span>{readingTime(post.content)}</span>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="font-semibold text-brand-600 hover:text-brand-800"
                    >
                      Baca →
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <nav className="mt-10 flex items-center justify-center gap-2">
            {page > 1 && (
              <Link href={query({ page: page - 1 })} className="btn-ghost">
                ← Sebelumnya
              </Link>
            )}
            <span className="px-2 text-sm text-slate-600">
              Halaman {page} dari {totalPages}
            </span>
            {page < totalPages && (
              <Link href={query({ page: page + 1 })} className="btn-ghost">
                Berikutnya →
              </Link>
            )}
          </nav>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
