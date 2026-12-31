import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

try {
  const rows = await prisma.$queryRawUnsafe("select 1 as ok");
  console.log("CONNECTED", JSON.stringify(rows));
} catch (e) {
  console.log("ERR", e instanceof Error ? e.message.slice(0, 500) : String(e));
} finally {
  await prisma.$disconnect();
}
