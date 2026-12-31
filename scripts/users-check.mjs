import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const users = await prisma.user.findMany({
  select: { id: true, email: true, name: true, role: true },
});
console.log("USERS:", JSON.stringify(users));
const posts = await prisma.post.count();
console.log("POSTS:", posts);
await prisma.$disconnect();
