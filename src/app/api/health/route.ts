import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

/**
 * Diagnostic endpoint: reports which required environment variables are present
 * (never their values) and whether the database answers a trivial query.
 */
export async function GET() {
  const required = [
    "DATABASE_URL",
    "DIRECT_URL",
    "AUTH_SECRET",
    "NEXT_PUBLIC_SITE_URL",
  ];

  const env = Object.fromEntries(
    required.map((key) => [key, Boolean(process.env[key]?.trim())])
  );

  let database: { ok: boolean; error?: string } = { ok: false };
  try {
    await prisma.$queryRawUnsafe("select 1");
    database = { ok: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    database = { ok: false, error: message.split("\n").slice(0, 3).join(" ").slice(0, 300) };
  }

  const missing = Object.entries(env)
    .filter(([, present]) => !present)
    .map(([key]) => key);

  return NextResponse.json(
    {
      status: missing.length === 0 && database.ok ? "healthy" : "unhealthy",
      env,
      missing,
      database,
      nodeEnv: process.env.NODE_ENV,
    },
    { status: 200 }
  );
}
