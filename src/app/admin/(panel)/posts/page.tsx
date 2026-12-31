"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatDate } from "@/lib/utils";

type PostRow = {
  id: string;
  title: string;
  slug: string;
  status: string;
  views: number;
  updatedAt: string;
  category: { name: string; slug: string } | null;
};

export default function PostsListPage() {
  const router = useRouter();
  const [posts, setPosts] = useState<PostRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const perPage = 10;

  const load = useCallback(async (opts: { page: number; q: string; status: string }) => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      params.set("page", String(opts.page));
      if (opts.q) params.set("q", opts.q);
      if (opts.status) params.set("status", opts.status);
      const res = await fetch(`/api/posts?${params.toString()}`, { cache: "no-store" });
      if (res.status === 401) {
        router.replace("/admin/login");
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Gagal memuat");
      setPosts(data.posts);
      setTotal(data.total);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal memuat data");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const timer = setTimeout(() => {
      load({ page, q, status });
    }, 200);
    return () => clearTimeout(timer);
  }, [page, q, status, load]);

  async function remove(id: string, title: string) {
    if (!window.confirm(`Hapus tulisan "${title}"? Tindakan ini tidak dapat dibatalkan.`)) return;
    const res = await fetch(`/api/posts/${id}`, { method: "DELETE" });
    if (res.ok) {
      load({ page, q, status });
    } else {
      setError("Gagal menghapus tulisan");
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / perPage));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Tulisan</h1>
          <p className="mt-1 text-sm text-slate-600">{total} tulisan tersimpan.</p>
        </div>
        <Link href="/admin/posts/new" className="btn-primary">
          + Tulisan baru
        </Link>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row">
        <input
          type="search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
          placeholder="Cari judul…"
          className="field sm:max-w-xs"
        />
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="field sm:max-w-[180px]"
        >
          <option value="">Semua status</option>
          <option value="PUBLISHED">Terbit</option>
          <option value="DRAFT">Draf</option>
        </select>
      </div>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <p className="p-6 text-sm text-slate-500">Memuat…</p>
        ) : posts.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-semibold text-slate-800">Belum ada tulisan</p>
            <p className="mt-1 text-sm text-slate-600">
              Mulai dengan menulis artikel pertama Anda.
            </p>
            <Link href="/admin/posts/new" className="btn-primary mt-4">
              + Tulisan baru
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {posts.map((post) => (
              <li key={post.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <Link
                    href={`/admin/posts/${post.id}`}
                    className="block truncate font-semibold text-slate-900 hover:text-brand-600"
                  >
                    {post.title}
                  </Link>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span
                      className={`rounded-full px-2 py-0.5 font-semibold ${
                        post.status === "PUBLISHED"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {post.status === "PUBLISHED" ? "Terbit" : "Draf"}
                    </span>
                    {post.category && <span>{post.category.name}</span>}
                    <span>·</span>
                    <span>{formatDate(post.updatedAt)}</span>
                    <span>·</span>
                    <span>{post.views}× dibaca</span>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  {post.status === "PUBLISHED" && (
                    <Link href={`/blog/${post.slug}`} target="_blank" className="btn-ghost">
                      Lihat
                    </Link>
                  )}
                  <Link href={`/admin/posts/${post.id}`} className="btn-ghost">
                    Sunting
                  </Link>
                  <button
                    type="button"
                    onClick={() => remove(post.id, post.title)}
                    className="btn-danger"
                  >
                    Hapus
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="btn-ghost"
          >
            ← Sebelumnya
          </button>
          <span className="text-sm text-slate-600">
            Halaman {page} dari {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="btn-ghost"
          >
            Berikutnya →
          </button>
        </div>
      )}
    </div>
  );
}
