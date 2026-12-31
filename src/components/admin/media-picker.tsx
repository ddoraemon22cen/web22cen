"use client";

import { useState } from "react";

type MediaItem = {
  id: string;
  filename: string;
  mimeType: string;
  size: number;
  url: string;
};

export function MediaPicker({
  open,
  onClose,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (media: MediaItem) => void;
}) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setError("");
    try {
      const res = await fetch("/api/media?page=1", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Gagal memuat media");
      setItems(data.items);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal memuat media");
    } finally {
      setLoaded(true);
    }
  }

  if (open && !loaded) load();

  async function upload(file: File) {
    setUploading(true);
    setError("");
    try {
      const form = new FormData();
      form.set("file", file);
      const res = await fetch("/api/media", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Gagal mengunggah");
      setItems((prev) => [data.media, ...prev]);
      onSelect(data.media);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal mengunggah");
    } finally {
      setUploading(false);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 p-4">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h3 className="text-base font-bold text-slate-900">Pilih media</h3>
          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"
            aria-label="Tutup"
          >
            ✕
          </button>
        </div>

        <div className="border-b border-slate-200 px-5 py-4">
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-300 px-4 py-6 text-sm text-slate-600 hover:border-brand-400 hover:bg-brand-50/40">
            <input
              type="file"
              accept="image/*,application/pdf"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) upload(file);
                e.target.value = "";
              }}
            />
            {uploading ? "Mengunggah…" : "Klik untuk mengunggah gambar atau PDF (maks. 10 MB)"}
          </label>
          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
        </div>

        <div className="max-h-[50vh] overflow-y-auto p-5">
          {items.length === 0 ? (
            <p className="text-center text-sm text-slate-500">
              Belum ada media. Unggah file pertama Anda.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {items.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSelect(m)}
                  className="group overflow-hidden rounded-lg border border-slate-200 text-left hover:border-brand-500 hover:shadow-md"
                >
                  <div className="aspect-square bg-slate-100">
                    {m.mimeType.startsWith("image/") ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={m.url} alt={m.filename} className="h-full w-full object-cover" />
                    ) : (
                      <div className="grid h-full place-items-center text-xs font-semibold text-slate-500">
                        PDF
                      </div>
                    )}
                  </div>
                  <p className="truncate px-2 py-1.5 text-xs text-slate-700">{m.filename}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
