import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseUtcDate, calculateNights } from "@/lib/availability";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const checkInStr = searchParams.get("checkIn");
    const checkOutStr = searchParams.get("checkOut");
    const guests = Number(searchParams.get("guests") || "1");
    const tag = searchParams.get("tag");
    const featuredOnly = searchParams.get("featured") === "true";

    const hasDateRange = Boolean(
      checkInStr &&
        checkOutStr &&
        /^\d{4}-\d{2}-\d{2}$/.test(checkInStr) &&
        /^\d{4}-\d{2}-\d{2}$/.test(checkOutStr)
    );

    let checkIn: Date | null = null;
    let checkOut: Date | null = null;

    if (hasDateRange && checkInStr && checkOutStr) {
      checkIn = parseUtcDate(checkInStr);
      checkOut = parseUtcDate(checkOutStr);
      if (calculateNights(checkIn, checkOut) < 1) {
        return NextResponse.json(
          { error: "Check-out date must be after check-in date." },
          { status: 400 }
        );
      }
    }

    const rooms = await prisma.room.findMany({
      where: {
        isActive: true,
        isMaintenance: false,
        maxOccupancy: { gte: Number.isFinite(guests) && guests > 0 ? guests : 1 },
        ...(featuredOnly ? { featured: true } : {}),
        ...(tag && tag !== "All"
          ? {
              OR: [{ category: tag }, { tags: { has: tag } }],
            }
          : {}),
        ...(checkIn && checkOut
          ? {
              bookings: {
                none: {
                  status: { in: ["PENDING", "CONFIRMED", "CHECKED_IN"] },
                  AND: [{ checkIn: { lt: checkOut } }, { checkOut: { gt: checkIn } }],
                },
              },
              blockedDates: {
                none: {
                  AND: [
                    { startDate: { lt: checkOut } },
                    { endDate: { gt: checkIn } },
                  ],
                },
              },
            }
          : {}),
      },
      orderBy: [{ featured: "desc" }, { nightlyRate: "asc" }],
    });

    return NextResponse.json({ rooms });
  } catch (error) {
    console.error("GET /api/rooms error:", error);
    return NextResponse.json(
      { error: "Unable to load rooms right now." },
      { status: 500 }
    );
  }
}
