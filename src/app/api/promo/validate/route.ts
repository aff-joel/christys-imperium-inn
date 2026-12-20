import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const rawCode = typeof body.code === "string" ? body.code.trim().toUpperCase() : "";

    if (!rawCode) {
      return NextResponse.json(
        { error: "Please enter a promo code." },
        { status: 400 }
      );
    }

    const promo = await prisma.promoCode.findUnique({
      where: { code: rawCode },
    });

    if (!promo || !promo.isActive) {
      return NextResponse.json(
        { error: "Promo code not found or inactive." },
        { status: 404 }
      );
    }

    if (promo.expiresAt && new Date(promo.expiresAt) < new Date()) {
      return NextResponse.json(
        { error: "This promo code has expired." },
        { status: 400 }
      );
    }

    if (promo.maxUses !== null && promo.usedCount >= promo.maxUses) {
      return NextResponse.json(
        { error: "This promo code has reached its redemption limit." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      promo: {
        id: promo.id,
        code: promo.code,
        description: promo.description,
        discountType: promo.discountType,
        discountValue: promo.discountValue,
      },
    });
  } catch (error) {
    console.error("POST /api/promo/validate error:", error);
    return NextResponse.json(
      { error: "Failed to validate promo code." },
      { status: 500 }
    );
  }
}
