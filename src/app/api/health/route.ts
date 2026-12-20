import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const hasDatabaseUrl = Boolean(process.env.DATABASE_URL);
  const hasAuthSecret = Boolean(process.env.AUTH_SECRET);
  const hasPaystackKey = Boolean(process.env.PAYSTACK_SECRET_KEY);

  try {
    const [roomCount, userCount] = await Promise.all([
      prisma.room.count(),
      prisma.user.count(),
    ]);

    return NextResponse.json({
      ok: true,
      env: { hasDatabaseUrl, hasAuthSecret, hasPaystackKey },
      database: { connected: true, roomCount, userCount },
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        env: { hasDatabaseUrl, hasAuthSecret, hasPaystackKey },
        database: {
          connected: false,
          error: err instanceof Error ? err.message : "Database error",
        },
      },
      { status: 500 }
    );
  }
}
