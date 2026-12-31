"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { RichEditor } from "@/components/admin/rich-editor";
import { MediaPicker } from "@/components/admin/media-picker";

type Category = { id: string; name: string; slug: string };

type PostData = {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  status: "DRAFT" | "PUBLISHED";
  categoryId: string;
};

const emptyPost: PostData = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  coverImage: "",
  status: "DRAFT",
  categoryId: "",
};

export default function PostForm({ postId }: { postId?: string }) {
  const router = useRouter();
  const [post, setPost] = useState<PostData>(emptyPost);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(Boolean(postId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pickerFor, setPickerFor] = useState<"cover" | "content" | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      try {
        const catRes = await fetch("/api/categories", { cache: "no-store" });
        const catData = await catRes.json();
        if (!cancelled) setCategories(catData.categories ?? []);

        if (postId) {
          const res = await fetch(`/api/posts/${postId}`, { cache: "no-store" });
          if (res.status === 401) {
            router.replace("/admin/login");
            return;
          }
          const data = await res.json();
          if (!res.ok) throw new Error(data.error ?? "Gagal memuat tulisan");
          if (!cancelled) {
            setPost({
              id: data.post.id,
              title: data.post.title ?? "",
              slug: data.post.slug ?? "",
              excerpt: data.post.excerpt ?? "",
              content: data.post.content ?? "",
              coverImage: data.post.coverImage ?? "",
              status: data.post.status === "PUBLISHED" ? "PUBLISHED" : "DRAFT",
              categoryId: data.post.categoryId ?? "",
            });
          }
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Gagal memuat data");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [postId, router]);

  function set<K extends keyof PostData>(key: K, value: PostData[K]) {
    setPost((prev) => ({ ...prev, [key]: value }));
  }

  async function save(statusOverride?: "DRAFT" | "PUBLISHED") {
    setError("");
    setMessage("");
    const payload = {
      title: post.title,
      slug: post.slug || undefined,
      excerpt: post.excerpt,
      content: post.content,
      coverImage: post.coverImage || undefined,
      status: statusOverride ?? post.status,
      categoryId: post.categoryId || null,
    };

    if (payload.title.trim().length < 3) {
      setError("Judul minimal 3 karakter");
      return;
    }
    if (payload.content.trim().length < 10) {
      setError("Konten minimal 10 karakter");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(postId ? `/api/posts/${postId}` : "/api/posts", {
        method: postId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Gagal menyimpan");
      if (statusOverride) set("status", statusOverride);
      setMessage("Tersimpan.");
      if (!postId) {
        router.replace(`/admin/posts/${data.post.id}`);
      } else {
        router.refresh();
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal menyimpan");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-slate-500">Memuat data tulisan…</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link href="/admin/posts" className="text-sm text-slate-500 hover:text-brand-600">
            ← Semua tulisan
          </Link>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            {postId ? "Sunting tulisan" : "Tulisan baru"}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => save("DRAFT")}
            disabled={saving}
            className="btn-ghost"
          >
            Simpan draf
          </button>
          <button
            type="button"
            onClick={() => save("PUBLISHED")}
            disabled={saving}
            className="btn-primary"
          >
            {saving ? "Menyimpan…" : "Terbitkan"}
          </button>
        </div>
      </div>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
      {message && (
        <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {message}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <div>
            <label htmlFor="title" className="label">
              Judul
            </label>
            <input
              id="title"
              value={post.title}
              onChange={(e) => set("title", e.target.value)}
              className="field text-base"
              placeholder="Judul artikel"
            />
          </div>

          <div>
            <label htmlFor="excerpt" className="label">
              Ringkasan (opsional)
            </label>
            <textarea
              id="excerpt"
              rows={2}
              value={post.excerpt}
              onChange={(e) => set("excerpt", e.target.value)}
              className="field"
              placeholder="Satu atau dua kalimat ringkasan untuk daftar artikel dan SEO."
            />
          </div>

          <div>
            <span className="label">Isi tulisan</span>
            <RichEditor
              value={post.content}
              onChange={(html) => set("content", html)}
              onPickImage={() => setPickerFor("content")}
            />
          </div>
        </div>

        <aside className="space-y-5">
          <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div>
              <label htmlFor="slug" className="label">
                Slug URL
              </label>
              <input
                id="slug"
                value={post.slug}
                onChange={(e) => set("slug", e.target.value)}
                className="field font-mono text-xs"
                placeholder="otomatis-dari-judul"
              />
              <p className="mt-1 text-xs text-slate-500">
                Kosongkan agar dibuat otomatis dari judul.
              </p>
            </div>

            <div>
              <label htmlFor="category" className="label">
                Kategori
              </label>
              <select
                id="category"
                value={post.categoryId}
                onChange={(e) => set("categoryId", e.target.value)}
                className="field"
              >
                <option value="">Tanpa kategori</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="label">Gambar sampul</span>
              {post.coverImage ? (
                <div className="overflow-hidden rounded-lg border border-slate-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={post.coverImage} alt="Sampul" className="aspect-[16/9] w-full object-cover" />
                </div>
              ) : (
                <div className="grid aspect-[16/9] place-items-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-500">
                  Belum ada sampul
                </div>
              )}
              <div className="mt-2 flex flex-wrap gap-2">
                <button type="button" onClick={() => setPickerFor("cover")} className="btn-ghost">
                  {post.coverImage ? "Ganti" : "Pilih gambar"}
                </button>
                {post.coverImage && (
                  <button
                    type="button"
                    onClick={() => set("coverImage", "")}
                    className="btn-danger"
                  >
                    Hapus
                  </button>
                )}
              </div>
            </div>

            <div className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
              Status saat ini:{" "}
              <strong className={post.status === "PUBLISHED" ? "text-emerald-700" : "text-amber-700"}>
                {post.status === "PUBLISHED" ? "Terbit" : "Draf"}
              </strong>
            </div>
          </section>

          {postId && post.status === "PUBLISHED" && (
            <Link href={`/blog/${post.slug}`} target="_blank" className="btn-ghost w-full">
              Lihat di situs ↗
            </Link>
          )}
        </aside>
      </div>

      <MediaPicker
        open={pickerFor !== null}
        onClose={() => setPickerFor(null)}
        onSelect={(media) => {
          if (pickerFor === "cover") {
            set("coverImage", media.url);
          } else if (pickerFor === "content") {
            set(
              "content",
              `${post.content}<p><img src="${media.url}" alt="${media.filename.replace(/"/g, "")}" /></p>`
            );
          }
          setPickerFor(null);
        }}
      />
    </div>
  );
}
