# Web22cen

Situs pribadi dengan **CMS mandiri** untuk menulis, mengunggah, dan menerbitkan konten langsung dari browser (desktop maupun ponsel).

- **Stack**: Next.js 15 (App Router) + TypeScript + PostgreSQL + Prisma
- **Editor**: TipTap (judul, daftar, tautan, gambar, kutipan, blok kode)
- **Media**: unggah gambar/PDF ke database (maks. 10 MB per file)
- **SEO**: metadata per artikel, Open Graph, `sitemap.xml`, `robots.txt`
- **Responsif**: satu tampilan untuk ponsel, tablet, dan desktop; bisa dipasang sebagai PWA

## Menjalankan secara lokal

1. Siapkan PostgreSQL (lokal atau dari Neon/Supabase/Railway).
2. Salin konfigurasi dan isi kredensial:

   ```bash
   cp .env.example .env
   ```

3. Pasang dependensi dan siapkan database:

   ```bash
   bun install          # atau: npm install
   bunx prisma db push  # membuat tabel
   bunx node prisma/seed.mjs   # membuat akun admin + artikel contoh
   ```

4. Jalankan:

   ```bash
   bun run dev          # http://localhost:3000
   ```

5. Buka `http://localhost:3000/admin` dan masuk dengan `ADMIN_EMAIL` + `ADMIN_PASSWORD` dari `.env`.

## Deploy ke produksi

Wajib diisi di environment hosting:

| Variabel | Keterangan |
|---|---|
| `DATABASE_URL` | Connection string PostgreSQL (gunakan URL pooler bila memakai Neon) |
| `AUTH_SECRET` | String acak panjang, mis. `openssl rand -base64 32` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | Akun admin untuk seed |
| `NEXT_PUBLIC_SITE_URL` | URL publik situs, mis. `https://web22cen.example.com` |

**Vercel**: impor repo, tambahkan env di atas, lalu jalankan `prisma db push` dan seed dari mesin lokal (atau GitHub Actions).

**Docker / VPS**:

```bash
docker compose up -d --build
docker compose exec app npx prisma db push
docker compose exec app node prisma/seed.mjs
```

## Struktur

```
src/app/            halaman publik (beranda, blog, tentang) + /admin + /api
src/components/     header/footer publik, shell admin, editor, media picker
src/lib/            prisma, auth (JWT + bcrypt), sanitasi HTML, utils
prisma/schema.prisma  User, Post, Category, Media, Setting
```

## Keamanan

- Password di-hash dengan bcrypt; sesi memakai cookie httpOnly bertanda JWT.
- Semua `/admin/**` dilindungi middleware; API memeriksa sesi di setiap handler.
- Konten artikel disaring `sanitize-html` sebelum disimpan.
- File unggahan divalidasi tipe dan ukurannya; nama file dinormalisasi.
