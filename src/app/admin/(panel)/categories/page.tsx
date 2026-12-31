"use client";

import { useCallback, useEffect, useState } from "react";

type Category = {
  id: string;
  name: string;
  slug: string;
  _count?: { posts: number };
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/categories", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Gagal memuat kategori");
      setCategories(data.categories);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal memuat kategori");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function add(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (name.trim().length < 2) {
      setError("Nama kategori minimal 2 karakter");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Gagal menambah kategori");
      setName("");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal menambah kategori");
    } finally {
      setSaving(false);
    }
  }

  async function remove(category: Category) {
    if (
      !window.confirm(
        `Hapus kategori "${category.name}"? Tulisan di dalamnya tidak ikut terhapus, hanya kehilangan kategori.`
      )
    )
      return;
    const res = await fetch(`/api/categories?id=${encodeURIComponent(category.id)}`, {
      method: "DELETE",
    });
    if (res.ok) await load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Kategori</h1>
        <p className="mt-1 text-sm text-slate-600">
          Kelompokkan tulisan agar pembaca mudah menjelajah.
        </p>
      </div>

      <form
        onSubmit={add}
        className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row"
      >
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="field sm:max-w-xs"
          placeholder="Nama kategori baru"
        />
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? "Menyimpan…" : "Tambah kategori"}
        </button>
      </form>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <p className="p-6 text-sm text-slate-500">Memuat…</p>
        ) : categories.length === 0 ? (
          <p className="p-6 text-sm text-slate-600">Belum ada kategori.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {categories.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-4 p-4">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-900">{c.name}</p>
                  <p className="text-xs text-slate-500">
                    /{c.slug} · {c._count?.posts ?? 0} tulisan
                  </p>
                </div>
                <button type="button" onClick={() => remove(c)} className="btn-danger">
                  Hapus
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
