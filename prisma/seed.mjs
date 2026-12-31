import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const email = (process.env.ADMIN_EMAIL ?? "admin@web22cen.local").toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "admin12345";
  const name = process.env.ADMIN_NAME ?? "Administrator";

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`Admin sudah ada: ${email}`);
  } else {
    const hash = await bcrypt.hash(password, 10);
    await prisma.user.create({
      data: { email, name, password: hash, role: "ADMIN" },
    });
    console.log(`Admin dibuat: ${email} (password dari ADMIN_PASSWORD)`);
  }

  const defaultCategories = ["Umum", "Teknologi", "Tutorial"];
  for (const catName of defaultCategories) {
    const slug = catName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const exists = await prisma.category.findFirst({ where: { OR: [{ name: catName }, { slug }] } });
    if (!exists) {
      await prisma.category.create({ data: { name: catName, slug } });
      console.log(`Kategori dibuat: ${catName}`);
    }
  }

  const postCount = await prisma.post.count();
  if (postCount === 0) {
    const admin = await prisma.user.findUnique({ where: { email } });
    const category = await prisma.category.findFirst({ where: { slug: "umum" } });
    await prisma.post.create({
      data: {
        title: "Selamat datang di Web22cen",
        slug: "selamat-datang-di-web22cen",
        excerpt:
          "Situs ini dilengkapi CMS mandiri: Anda dapat menulis, mengunggah gambar, dan menerbitkan artikel langsung dari browser.",
        content:
          "<p>Selamat datang! Ini adalah artikel contoh yang dibuat otomatis saat instalasi.</p>" +
          "<h2>Yang bisa Anda lakukan</h2>" +
          "<ul><li>Masuk ke panel admin lewat tombol <strong>Masuk CMS</strong>.</li>" +
          "<li>Membuat tulisan baru dengan editor kaya, termasuk gambar dan daftar.</li>" +
          "<li>Mengunggah media (gambar, PDF) lalu memakainya di artikel.</li>" +
          "<li>Mengatur kategori dan status draf atau terbit.</li></ul>" +
          "<p>Setelah login, pilih <em>Tulisan → Tulisan baru</em> untuk mulai menulis.</p>",
        status: "PUBLISHED",
        publishedAt: new Date(),
        authorId: admin?.id ?? null,
        categoryId: category?.id ?? null,
      },
    });
    console.log("Artikel contoh dibuat.");
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
