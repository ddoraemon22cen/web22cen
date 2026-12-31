import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { sanitizePostContent } from "@/lib/sanitize";
import { uniqueSlug } from "@/lib/utils";

const updateSchema = z.object({
  title: z.string().min(3, "Judul minimal 3 karakter").max(200),
  slug: z.string().max(200).optional(),
  excerpt: z.string().max(500).optional(),
  content: z.string().min(1, "Konten wajib diisi"),
  coverImage: z.string().optional(),
  status: z.enum(["DRAFT", "PUBLISHED"]).default("DRAFT"),
  categoryId: z.string().optional().nullable(),
});

export async function GET(_request: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  const post = await prisma.post.findUnique({
    where: { id },
    include: { category: true },
  });
  if (!post) return NextResponse.json({ error: "Tulisan tidak ditemukan" }, { status: 404 });

  return NextResponse.json({ post });
}

export async function PUT(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  const existing = await prisma.post.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Tulisan tidak ditemukan" }, { status: 404 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid" }, { status: 400 });
  }

  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0]?.message ?? "Data tidak valid" },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const slug = await uniqueSlug(data.slug || data.title, id);

  const post = await prisma.post.update({
    where: { id },
    data: {
      title: data.title.trim(),
      slug,
      excerpt: data.excerpt?.trim() || null,
      content: sanitizePostContent(data.content),
      coverImage: data.coverImage || null,
      status: data.status,
      publishedAt:
        data.status === "PUBLISHED" ? (existing.publishedAt ?? new Date()) : null,
      categoryId: data.categoryId || null,
    },
    select: { id: true, slug: true },
  });

  return NextResponse.json({ ok: true, post });
}

export async function DELETE(_request: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  await prisma.post.delete({ where: { id } }).catch(() => null);
  return NextResponse.json({ ok: true });
}
