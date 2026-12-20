import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { adminWalkInBookingSchema } from "@/lib/validators";
import {
  parseUtcDate,
  calculateNights,
  isRoomAvailable,
} from "@/lib/availability";
import {
  calculateBookingPricing,
  generateBookingReference,
} from "@/lib/pricing";
import { getHotelSettings } from "@/lib/settings";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const q = searchParams.get("q")?.trim();

    const bookings = await prisma.booking.findMany({
      where: {
        ...(status && status !== "ALL"
          ? { status: status as Prisma.EnumBookingStatusFilter }
          : {}),
        ...(q
          ? {
              OR: [
                { referenceCode: { contains: q, mode: "insensitive" } },
                { guestName: { contains: q, mode: "insensitive" } },
                { guestEmail: { contains: q, mode: "insensitive" } },
                { guestPhone: { contains: q, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: {
        room: { select: { id: true, title: true, slug: true } },
        addOns: true,
        promoCode: { select: { code: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    const settings = await getHotelSettings();
    return NextResponse.json({ bookings, settings });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("GET /api/admin/bookings error:", error);
    return NextResponse.json(
      { error: "Failed to load bookings." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();

    const json = await request.json();
    const parsed = adminWalkInBookingSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid booking input." },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const checkIn = parseUtcDate(input.checkIn);
    const checkOut = parseUtcDate(input.checkOut);
    const nights = calculateNights(checkIn, checkOut);

    if (nights < 1) {
      return NextResponse.json(
        { error: "Check-out must be after check-in." },
        { status: 400 }
      );
    }

    const settings = await getHotelSettings();

    const booking = await prisma.$transaction(
      async (tx) => {
        const room = await tx.room.findUnique({ where: { id: input.roomId } });
        if (!room) throw new Error("ROOM_NOT_FOUND");
        if (input.guestsCount > room.maxOccupancy) {
          throw new Error(`MAX_OCCUPANCY_${room.maxOccupancy}`);
        }

        const avail = await isRoomAvailable(tx, room.id, checkIn, checkOut);
        if (!avail.available) {
          throw new Error(`UNAVAILABLE:${avail.reason}`);
        }

        const selectedAddOns = input.addOnIds.length
          ? await tx.addOn.findMany({ where: { id: { in: input.addOnIds } } })
          : [];

        const pricing = calculateBookingPricing({
          nightlyRateCents: room.nightlyRate,
          nights,
          addOns: selectedAddOns.map((a) => ({
            id: a.id,
            name: a.name,
            priceCents: a.price,
            perNight: a.perNight,
          })),
          promo: null,
          taxRatePercent: settings.taxRatePercent,
          serviceFeeFlatCents: settings.serviceFeeFlat,
        });

        return tx.booking.create({
          data: {
            referenceCode: generateBookingReference(),
            roomId: room.id,
            guestName: input.guestName,
            guestEmail: input.guestEmail.toLowerCase(),
            guestPhone: input.guestPhone,
            guestsCount: input.guestsCount,
            checkIn,
            checkOut,
            nights: pricing.nights,
            nightlyRateSnapshot: room.nightlyRate,
            roomSubtotal: pricing.roomSubtotal,
            addOnsTotal: pricing.addOnsTotal,
            discountAmount: pricing.discountAmount,
            taxAmount: pricing.taxAmount,
            serviceFee: pricing.serviceFee,
            totalAmount: pricing.totalAmount,
            specialRequests: input.specialRequests || null,
            staffNotes: input.staffNotes || null,
            status: input.status,
            paymentMethod: input.paymentMethod,
            paymentStatus: input.paymentStatus,
            source: input.source,
            addOns: { create: pricing.addOnLineItems },
          },
          include: {
            room: { select: { id: true, title: true, slug: true } },
            addOns: true,
          },
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
    );

    return NextResponse.json({ booking }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const msg = error instanceof Error ? error.message : "Failed";
    if (msg.startsWith("UNAVAILABLE:")) {
      return NextResponse.json(
        { error: msg.replace("UNAVAILABLE:", "") },
        { status: 409 }
      );
    }
    if (msg.startsWith("MAX_OCCUPANCY_")) {
      return NextResponse.json(
        { error: `Room max occupancy is ${msg.replace("MAX_OCCUPANCY_", "")}.` },
        { status: 400 }
      );
    }
    console.error("POST /api/admin/bookings error:", error);
    return NextResponse.json(
      { error: "Failed to create walk-in booking." },
      { status: 500 }
    );
  }
}
