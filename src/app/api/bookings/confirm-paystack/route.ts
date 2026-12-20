import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPaystackTransaction } from "@/lib/paystack";

export async function POST(request: NextRequest) {
  try {
    const { referenceCode, paystackReference } = await request.json();
    if (!referenceCode || !paystackReference) {
      return NextResponse.json(
        { error: "Missing Paystack verification fields." },
        { status: 400 }
      );
    }

    const tx = await verifyPaystackTransaction(paystackReference);
    if (tx && tx.status === "success") {
      const booking = await prisma.booking.update({
        where: { referenceCode },
        data: {
          status: "CONFIRMED",
          paymentStatus: "PAID",
          paystackReference: tx.reference,
          paystackTransactionId: String(tx.id),
          emailReceiptSentAt: new Date(),
        },
        include: { room: true, addOns: true },
      });
      return NextResponse.json({ verified: true, booking });
    }

    return NextResponse.json({ verified: false });
  } catch (error) {
    console.error("POST /api/bookings/confirm-paystack error:", error);
    return NextResponse.json({ verified: false }, { status: 500 });
  }
}
