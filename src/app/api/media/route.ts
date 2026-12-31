import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const ALLOWED = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
  "application/pdf",
]);

const MAX_BYTES = 10 * 1024 * 1024;

function parseImageSize(buf: Buffer, mime: string): { width: number; height: number } | null {
  try {
    if (mime === "image/png" && buf.length > 24) {
      return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    }
    if (mime === "image/gif" && buf.length > 10) {
      return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
    }
    if (mime === "image/jpeg" || mime === "image/jpg") {
      let i = 2;
      while (i < buf.length - 9) {
        if (buf[i] !== 0xff) { i++; continue; }
        const marker = buf[i + 1];
        if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
          return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
        }
        const len = buf.readUInt16BE(i + 2);
        i += 2 + (Number.isFinite(len) && len > 0 ? len : 2);
      }
    }
  } catch {
    return null;
  }
  return null;
}

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(request.url);
  const page = Math.max(1, Number(url.searchParams.get("page") ?? 1));
  const perPage = 24;

  const [total, items] = await Promise.all([
    prisma.media.count(),
    prisma.media.findMany({
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * perPage,
      take: perPage,
      select: {
        id: true,
        filename: true,
        mimeType: true,
        size: true,
        width: true,
        height: true,
        createdAt: true,
      },
    }),
  ]);

  return NextResponse.json({
    items: items.map((m) => ({ ...m, url: `/api/media/${m.id}` })),
    total,
    page,
    perPage,
  });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Format unggahan tidak valid" }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "File wajib dipilih" }, { status: 400 });
  }
  if (!ALLOWED.has(file.type)) {
    return NextResponse.json(
      { error: "Tipe file tidak didukung (gunakan JPG, PNG, WEBP, GIF, AVIF, atau PDF)" },
      { status: 415 }
    );
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Ukuran file maksimal 10 MB" }, { status: 413 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const dims = parseImageSize(buffer, file.type);
  const safeName = file.name.replace(/[^\w.\-() ]/g, "_").slice(0, 120) || "file";

  const media = await prisma.media.create({
    data: {
      filename: safeName,
      mimeType: file.type,
      size: buffer.length,
      width: dims?.width ?? null,
      height: dims?.height ?? null,
      data: buffer,
    },
    select: { id: true, filename: true, mimeType: true, size: true },
  });

  return NextResponse.json({ ok: true, media: { ...media, url: `/api/media/${media.id}` } }, { status: 201 });
}
