import slugifyLib from "slugify";
import { prisma } from "./prisma";

export function slugify(input: string) {
  const base = slugifyLib(input, { lower: true, strict: true, locale: "id" });
  return base || `post-${Date.now()}`;
}

export async function uniqueSlug(base: string, excludeId?: string) {
  const slug = slugify(base);
  let candidate = slug;
  let i = 1;
  // Loop until we find a free slug (bounded by table size in practice).
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const existing = await prisma.post.findFirst({
      where: { slug: candidate, ...(excludeId ? { id: { not: excludeId } } : {}) },
      select: { id: true },
    });
    if (!existing) return candidate;
    candidate = `${slug}-${++i}`;
  }
}

export function formatDate(date: Date | string | null | undefined) {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function readingTime(html: string) {
  const text = html.replace(/<[^>]+>/g, " ");
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 200));
  return `${minutes} menit baca`;
}
