import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { getHotelSettings } from "@/lib/settings";

export async function GET() {
  try {
    await requireAdmin();

    const now = new Date();
    const startOfMonth = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)
    );
    const todayStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
    );
    const todayEnd = new Date(todayStart);
    todayEnd.setUTCDate(todayEnd.getUTCDate() + 1);

    const thirtyDaysAgo = new Date(todayStart);
    thirtyDaysAgo.setUTCDate(thirtyDaysAgo.getUTCDate() - 29);

    const [
      rooms,
      monthBookings,
      todaysCheckIns,
      todaysCheckOuts,
      pendingCount,
      occupiedTodayCount,
      recentBookings,
      upcomingArrivals,
      last30Bookings,
      unreadMessagesCount,
      settings,
    ] = await Promise.all([
      prisma.room.count({ where: { isActive: true, isMaintenance: false } }),
      prisma.booking.findMany({
        where: {
          status: { not: "CANCELLED" },
          createdAt: { gte: startOfMonth },
        },
        select: { totalAmount: true },
      }),
      prisma.booking.count({
        where: {
          status: { in: ["CONFIRMED", "CHECKED_IN"] },
          checkIn: { gte: todayStart, lt: todayEnd },
        },
      }),
      prisma.booking.count({
        where: {
          status: { in: ["CHECKED_IN", "CHECKED_OUT"] },
          checkOut: { gte: todayStart, lt: todayEnd },
        },
      }),
      prisma.booking.count({ where: { status: "PENDING" } }),
      prisma.booking.count({
        where: {
          status: { in: ["CONFIRMED", "CHECKED_IN"] },
          checkIn: { lte: todayStart },
          checkOut: { gt: todayStart },
        },
      }),
      prisma.booking.findMany({
        take: 6,
        orderBy: { createdAt: "desc" },
        include: { room: { select: { title: true } } },
      }),
      prisma.booking.findMany({
        where: {
          status: { in: ["CONFIRMED", "PENDING"] },
          checkIn: { gte: todayStart },
        },
        take: 6,
        orderBy: { checkIn: "asc" },
        include: { room: { select: { title: true } } },
      }),
      prisma.booking.findMany({
        where: {
          status: { not: "CANCELLED" },
          createdAt: { gte: thirtyDaysAgo },
        },
        select: { createdAt: true, totalAmount: true },
      }),
      prisma.contactMessage.count({ where: { status: "UNREAD" } }),
      getHotelSettings(),
    ]);

    const monthlyRevenueCents = monthBookings.reduce(
      (sum, b) => sum + b.totalAmount,
      0
    );
    const occupancyRate =
      rooms > 0 ? Math.min(100, Math.round((occupiedTodayCount / rooms) * 100)) : 0;

    // Build 30-day revenue & booking count series
    const chartMap = new Map<string, { date: string; revenue: number; bookings: number }>();
    for (let i = 0; i < 30; i++) {
      const d = new Date(thirtyDaysAgo);
      d.setUTCDate(thirtyDaysAgo.getUTCDate() + i);
      const key = d.toISOString().slice(0, 10);
      chartMap.set(key, { date: key, revenue: 0, bookings: 0 });
    }
    for (const b of last30Bookings) {
      const key = b.createdAt.toISOString().slice(0, 10);
      const entry = chartMap.get(key);
      if (entry) {
        entry.revenue += Math.round(b.totalAmount / 100);
        entry.bookings += 1;
      }
    }

    return NextResponse.json({
      kpis: {
        monthlyRevenueCents,
        occupancyRate,
        todaysCheckIns,
        todaysCheckOuts,
        pendingCount,
        unreadMessagesCount,
        activeRoomsCount: rooms,
      },
      chartData: Array.from(chartMap.values()),
      recentBookings,
      upcomingArrivals,
      settings,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("GET /api/admin/dashboard error:", error);
    return NextResponse.json(
      { error: "Failed to load dashboard metrics." },
      { status: 500 }
    );
  }
}
