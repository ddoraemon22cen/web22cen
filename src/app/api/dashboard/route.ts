import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { stripHtml } from "@/lib/sanitize";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [posts, categories, media] = await Promise.all([
    prisma.post.count(),
    prisma.category.count(),
    prisma.media.count(),
  ]);
  const published = await prisma.post.count({ where: { status: "PUBLISHED" } });
  const views = await prisma.post.aggregate({ _sum: { views: true } });

  const recent = await prisma.post.findMany({
    orderBy: { updatedAt: "desc" },
    take: 5,
    select: { id: true, title: true, status: true, updatedAt: true },
  });

  const top = await prisma.post.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { views: "desc" },
    take: 5,
    select: { id: true, title: true, slug: true, views: true, excerpt: true },
  });

  return NextResponse.json({
    stats: {
      posts,
      published,
      drafts: posts - published,
      categories,
      media,
      views: views._sum.views ?? 0,
    },
    recent,
    top: top.map((t) => ({ ...t, excerpt: stripHtml(t.excerpt ?? "", 90) })),
  });
}
