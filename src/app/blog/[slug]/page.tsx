import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatDate, readingTime } from "@/lib/utils";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.post.findFirst({
    where: { slug, status: "PUBLISHED" },
    select: { title: true, excerpt: true, coverImage: true, publishedAt: true },
  });
  if (!post) return { title: "Artikel tidak ditemukan" };

  return {
    title: post.title,
    description: post.excerpt ?? undefined,
    openGraph: {
      title: post.title,
      description: post.excerpt ?? undefined,
      type: "article",
      publishedTime: post.publishedAt?.toISOString(),
      images: post.coverImage ? [{ url: post.coverImage }] : undefined,
    },
    twitter: { card: "summary_large_image", title: post.title },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;

  const post = await prisma.post.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: {
      category: { select: { name: true, slug: true } },
      author: { select: { name: true } },
    },
  });

  if (!post) notFound();

  // Fire-and-forget view counter.
  prisma.post
    .update({ where: { id: post.id }, data: { views: { increment: 1 } } })
    .catch(() => {});

  const related = await prisma.post.findMany({
    where: {
      status: "PUBLISHED",
      id: { not: post.id },
      ...(post.categoryId ? { categoryId: post.categoryId } : {}),
    },
    orderBy: { publishedAt: "desc" },
    take: 3,
    select: { id: true, title: true, slug: true, publishedAt: true },
  });

  return (
    <div className="min-h-screen bg-slate-50">
      <SiteHeader />

      <main className="container-page py-10 sm:py-14">
        <nav className="mb-6 text-sm text-slate-500">
          <Link href="/" className="hover:text-brand-600">
            Beranda
          </Link>
          <span className="mx-2">/</span>
          <Link href="/blog" className="hover:text-brand-600">
            Artikel
          </Link>
          <span className="mx-2">/</span>
          <span className="text-slate-700">{post.title}</span>
        </nav>

        <article className="mx-auto max-w-3xl">
          <header>
            <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
              {post.category && (
                <Link
                  href={`/blog?category=${post.category.slug}`}
                  className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700"
                >
                  {post.category.name}
                </Link>
              )}
              <time dateTime={post.publishedAt?.toISOString()}>
                {formatDate(post.publishedAt)}
              </time>
              <span>·</span>
              <span>{readingTime(post.content)}</span>
            </div>

            <h1 className="mt-4 text-3xl font-black leading-tight tracking-tight text-slate-900 sm:text-4xl">
              {post.title}
            </h1>

            {post.excerpt && (
              <p className="mt-4 text-lg leading-8 text-slate-600">{post.excerpt}</p>
            )}

            <div className="mt-5 flex items-center gap-3 border-y border-slate-200 py-4 text-sm text-slate-600">
              <div className="grid h-9 w-9 place-items-center rounded-full bg-brand-600 text-sm font-bold text-white">
                {(post.author?.name ?? "W").charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-semibold text-slate-800">{post.author?.name ?? "Redaksi"}</p>
                <p className="text-xs text-slate-500">
                  {post.views.toLocaleString("id-ID")} kali dibaca
                </p>
              </div>
            </div>
          </header>

          {post.coverImage && (
            <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={post.coverImage}
                alt={post.title}
                className="h-auto w-full object-cover"
              />
            </div>
          )}

          <div
            className="article-body mt-8"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />

          <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm font-semibold text-slate-800">Suka artikel ini?</p>
            <p className="mt-1 text-sm text-slate-600">
              Bagikan atau baca artikel lain di blog.
            </p>
            <Link href="/blog" className="btn-primary mt-4">
              Jelajahi artikel
            </Link>
          </div>
        </article>

        {related.length > 0 && (
          <section className="mx-auto mt-14 max-w-5xl">
            <h2 className="text-xl font-bold text-slate-900">Artikel terkait</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {related.map((r) => (
                <Link
                  key={r.id}
                  href={`/blog/${r.slug}`}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
                >
                  <p className="text-xs text-slate-500">{formatDate(r.publishedAt)}</p>
                  <h3 className="mt-2 font-semibold leading-snug text-slate-900 hover:text-brand-600">
                    {r.title}
                  </h3>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
