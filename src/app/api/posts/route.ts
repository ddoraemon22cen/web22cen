import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { sanitizePostContent } from "@/lib/sanitize";
import { uniqueSlug } from "@/lib/utils";

const postSchema = z.object({
  title: z.string().min(3, "Judul minimal 3 karakter").max(200),
  slug: z.string().max(200).optional(),
  excerpt: z.string().max(500).optional(),
  content: z.string().min(1, "Konten wajib diisi"),
  coverImage: z.string().optional(),
  status: z.enum(["DRAFT", "PUBLISHED"]).default("DRAFT"),
  categoryId: z.string().optional().nullable(),
});

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(request.url);
  const q = url.searchParams.get("q")?.trim() ?? "";
  const status = url.searchParams.get("status") ?? "";
  const page = Math.max(1, Number(url.searchParams.get("page") ?? 1));
  const perPage = 10;

  const where: Record<string, unknown> = {};
  if (q) where.OR = [{ title: { contains: q, mode: "insensitive" } }, { excerpt: { contains: q, mode: "insensitive" } }];
  if (status === "DRAFT" || status === "PUBLISHED") where.status = status;

  const [total, posts] = await Promise.all([
    prisma.post.count({ where }),
    prisma.post.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * perPage,
      take: perPage,
      select: {
        id: true,
        title: true,
        slug: true,
        status: true,
        views: true,
        updatedAt: true,
        publishedAt: true,
        category: { select: { name: true, slug: true } },
      },
    }),
  ]);

  return NextResponse.json({ posts, total, page, perPage });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid" }, { status: 400 });
  }

  const parsed = postSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0]?.message ?? "Data tidak valid" },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const slug = await uniqueSlug(data.slug || data.title);

  const post = await prisma.post.create({
    data: {
      title: data.title.trim(),
      slug,
      excerpt: data.excerpt?.trim() || null,
      content: sanitizePostContent(data.content),
      coverImage: data.coverImage || null,
      status: data.status,
      publishedAt: data.status === "PUBLISHED" ? new Date() : null,
      authorId: session.sub,
      categoryId: data.categoryId || null,
    },
    select: { id: true, slug: true },
  });

  return NextResponse.json({ ok: true, post }, { status: 201 });
}
