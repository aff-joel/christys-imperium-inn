import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { lookupSchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
  try {
    const json = await request.json();
    const parsed = lookupSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid lookup fields." },
        { status: 400 }
      );
    }

    const { referenceCode, email } = parsed.data;
    const booking = await prisma.booking.findFirst({
      where: {
        referenceCode: { equals: referenceCode.trim(), mode: "insensitive" },
        guestEmail: { equals: email.trim(), mode: "insensitive" },
      },
      include: {
        room: {
          select: {
            title: true,
            slug: true,
            images: true,
            bedType: true,
            category: true,
          },
        },
        addOns: true,
      },
    });

    if (!booking) {
      return NextResponse.json(
        {
          error:
            "No reservation matched that reference code and email address.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({ booking });
  } catch (error) {
    console.error("POST /api/bookings/lookup error:", error);
    return NextResponse.json(
      { error: "Unable to look up reservation." },
      { status: 500 }
    );
  }
}
