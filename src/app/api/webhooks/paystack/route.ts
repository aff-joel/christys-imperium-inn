import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPaystackWebhookSignature } from "@/lib/paystack";

export async function POST(request: NextRequest) {
  const signature = request.headers.get("x-paystack-signature");

  try {
    const rawBody = await request.text();
    const isValid = verifyPaystackWebhookSignature(rawBody, signature);

    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid Paystack webhook signature" },
        { status: 401 }
      );
    }

    const event = JSON.parse(rawBody) as {
      event?: string;
      data?: {
        id?: number;
        reference?: string;
        status?: string;
        metadata?: { bookingId?: string };
      };
    };

    if (event.event === "charge.success" && event.data?.reference) {
      const bookingId = event.data.metadata?.bookingId;
      const whereClause = bookingId
        ? { id: bookingId }
        : { paystackReference: event.data.reference };

      await prisma.booking.update({
        where: whereClause,
        data: {
          status: "CONFIRMED",
          paymentStatus: "PAID",
          paystackReference: event.data.reference,
          paystackTransactionId: event.data.id ? String(event.data.id) : null,
          emailReceiptSentAt: new Date(),
        },
      });
    } else if (event.event === "charge.failed" && event.data?.reference) {
      const bookingId = event.data.metadata?.bookingId;
      if (bookingId) {
        await prisma.booking.update({
          where: { id: bookingId },
          data: {
            paymentStatus: "FAILED",
          },
        });
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Paystack webhook error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 400 }
    );
  }
}
