import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { bookingCreateSchema } from "@/lib/validators";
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
import {
  isPaystackConfigured,
  initializePaystackTransaction,
} from "@/lib/paystack";

export async function POST(request: NextRequest) {
  try {
    const json = await request.json();
    const parsed = bookingCreateSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid booking details.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const checkIn = parseUtcDate(input.checkIn);
    const checkOut = parseUtcDate(input.checkOut);
    const nights = calculateNights(checkIn, checkOut);

    if (nights < 1 || nights > 60) {
      return NextResponse.json(
        { error: "Stay duration must be between 1 and 60 nights." },
        { status: 400 }
      );
    }

    const todayUtc = new Date();
    todayUtc.setUTCHours(0, 0, 0, 0);
    if (checkIn < todayUtc) {
      return NextResponse.json(
        { error: "Check-in date cannot be in the past." },
        { status: 400 }
      );
    }

    const settings = await getHotelSettings();

    const result = await prisma.$transaction(
      async (tx) => {
        const room = await tx.room.findUnique({
          where: { id: input.roomId },
        });

        if (!room) {
          throw new Error("ROOM_NOT_FOUND");
        }
        if (input.guestsCount > room.maxOccupancy) {
          throw new Error(`MAX_OCCUPANCY_${room.maxOccupancy}`);
        }

        const availability = await isRoomAvailable(
          tx,
          room.id,
          checkIn,
          checkOut
        );
        if (!availability.available) {
          throw new Error(`UNAVAILABLE:${availability.reason}`);
        }

        const selectedAddOns = input.addOnIds.length
          ? await tx.addOn.findMany({
              where: { id: { in: input.addOnIds }, isActive: true },
            })
          : [];

        let promo = null;
        if (input.promoCode) {
          const candidate = await tx.promoCode.findUnique({
            where: { code: input.promoCode.toUpperCase() },
          });
          if (
            candidate &&
            candidate.isActive &&
            (!candidate.expiresAt || candidate.expiresAt >= new Date()) &&
            (candidate.maxUses === null || candidate.usedCount < candidate.maxUses)
          ) {
            promo = candidate;
          } else {
            throw new Error("INVALID_PROMO");
          }
        }

        const pricing = calculateBookingPricing({
          nightlyRateCents: room.nightlyRate,
          nights,
          addOns: selectedAddOns.map((a) => ({
            id: a.id,
            name: a.name,
            priceCents: a.price,
            perNight: a.perNight,
          })),
          promo: promo
            ? {
                discountType: promo.discountType,
                discountValue: promo.discountValue,
              }
            : null,
          taxRatePercent: settings.taxRatePercent,
          serviceFeeFlatCents: settings.serviceFeeFlat,
        });

        const referenceCode = generateBookingReference();

        const booking = await tx.booking.create({
          data: {
            referenceCode,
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
            status:
              input.paymentMethod === "PAY_AT_HOTEL" ? "CONFIRMED" : "PENDING",
            paymentMethod: input.paymentMethod,
            paymentStatus: "UNPAID",
            source: "ONLINE",
            promoCodeId: promo?.id || null,
            emailReceiptSentAt:
              input.paymentMethod === "PAY_AT_HOTEL" ? new Date() : null,
            addOns: {
              create: pricing.addOnLineItems,
            },
          },
          include: {
            room: true,
            addOns: true,
          },
        });

        if (promo) {
          await tx.promoCode.update({
            where: { id: promo.id },
            data: { usedCount: { increment: 1 } },
          });
        }

        return booking;
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
    );

    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL ||
      `${request.nextUrl.protocol}//${request.nextUrl.host}`;

    if (input.paymentMethod === "PAYSTACK") {
      const paystackRef = `PSK-${result.referenceCode}-${Date.now()}`;

      if (isPaystackConfigured()) {
        const callbackUrl = `${appUrl}/book/confirmation?ref=${encodeURIComponent(
          result.referenceCode
        )}&email=${encodeURIComponent(result.guestEmail)}`;

        const initData = await initializePaystackTransaction({
          email: result.guestEmail,
          amountMinorUnits: result.totalAmount,
          reference: paystackRef,
          currency: (settings.currencyCode || "GHS").toUpperCase(),
          callbackUrl,
          metadata: {
            bookingId: result.id,
            referenceCode: result.referenceCode,
            roomTitle: result.room.title,
            guestName: result.guestName,
            checkIn: input.checkIn,
            checkOut: input.checkOut,
          },
        });

        await prisma.booking.update({
          where: { id: result.id },
          data: {
            paystackReference: initData.reference,
            paystackAccessCode: initData.access_code,
          },
        });

        return NextResponse.json({
          booking: result,
          checkoutUrl: initData.authorization_url,
          paystackSimulated: false,
        });
      }

      // Test-mode simulation when PAYSTACK_SECRET_KEY is not yet configured
      const updated = await prisma.booking.update({
        where: { id: result.id },
        data: {
          status: "CONFIRMED",
          paymentStatus: "PAID",
          paystackReference: `psk_test_sim_${result.referenceCode}`,
          emailReceiptSentAt: new Date(),
        },
        include: { room: true, addOns: true },
      });

      return NextResponse.json({
        booking: updated,
        checkoutUrl: `${appUrl}/book/confirmation?ref=${encodeURIComponent(
          updated.referenceCode
        )}&email=${encodeURIComponent(
          updated.guestEmail
        )}&paystackSimulated=1`,
        paystackSimulated: true,
      });
    }

    return NextResponse.json({
      booking: result,
      checkoutUrl: `${appUrl}/book/confirmation?ref=${encodeURIComponent(
        result.referenceCode
      )}&email=${encodeURIComponent(result.guestEmail)}`,
      paystackSimulated: false,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Booking failed";
    if (message === "ROOM_NOT_FOUND") {
      return NextResponse.json(
        { error: "Selected room was not found." },
        { status: 404 }
      );
    }
    if (message.startsWith("MAX_OCCUPANCY_")) {
      const cap = message.replace("MAX_OCCUPANCY_", "");
      return NextResponse.json(
        { error: `Maximum occupancy for this room is ${cap} guests.` },
        { status: 400 }
      );
    }
    if (message.startsWith("UNAVAILABLE:")) {
      return NextResponse.json(
        { error: message.replace("UNAVAILABLE:", "") },
        { status: 409 }
      );
    }
    if (message === "INVALID_PROMO") {
      return NextResponse.json(
        { error: "Promo code is invalid or expired." },
        { status: 400 }
      );
    }
    console.error("POST /api/bookings error:", error);
    return NextResponse.json(
      { error: "Unable to complete booking. Please try again." },
      { status: 500 }
    );
  }
}
