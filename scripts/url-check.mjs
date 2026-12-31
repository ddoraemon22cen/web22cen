import { PrismaClient } from "@prisma/client";

const url = process.env.TEST_URL;
if (!url) {
  console.log("TEST_URL kosong");
  process.exit(1);
}

const prisma = new PrismaClient({ datasources: { db: { url } } });
try {
  const rows = await prisma.$queryRawUnsafe("select count(*)::int as posts from \"Post\"");
  console.log("OK", JSON.stringify(rows));
} catch (e) {
  console.log("ERR", e instanceof Error ? e.message.slice(0, 600) : String(e));
} finally {
  await prisma.$disconnect();
}
