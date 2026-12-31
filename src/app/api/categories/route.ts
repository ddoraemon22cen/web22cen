import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { slugify } from "@/lib/utils";

const schema = z.object({ name: z.string().min(2).max(60) });

export async function GET() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { posts: true } } },
  });
  return NextResponse.json({ categories });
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
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Nama kategori minimal 2 karakter" }, { status: 400 });
  }

  const name = parsed.data.name.trim();
  const slug = slugify(name);
  const exists = await prisma.category.findFirst({
    where: { OR: [{ name }, { slug }] },
  });
  if (exists) return NextResponse.json({ error: "Kategori sudah ada" }, { status: 409 });

  const category = await prisma.category.create({ data: { name, slug } });
  return NextResponse.json({ ok: true, category }, { status: 201 });
}

export async function DELETE(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID kategori wajib" }, { status: 400 });

  await prisma.category.delete({ where: { id } }).catch(() => null);
  return NextResponse.json({ ok: true });
}
