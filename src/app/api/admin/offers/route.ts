import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { addOnSchema, promoCodeSchema } from "@/lib/validators";

export async function GET() {
  try {
    await requireAdmin();
    const [addOns, promoCodes] = await Promise.all([
      prisma.addOn.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.promoCode.findMany({ orderBy: { createdAt: "desc" } }),
    ]);
    return NextResponse.json({ addOns, promoCodes });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("GET /api/admin/offers error:", error);
    return NextResponse.json({ error: "Failed to load offers." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(["ADMIN"]);
    const json = await request.json();

    if (json.kind === "addon") {
      const parsed = addOnSchema.safeParse(json);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid add-on fields." },
          { status: 400 }
        );
      }
      const addOn = await prisma.addOn.create({
        data: {
          name: parsed.data.name,
          description: parsed.data.description,
          price: Math.round(parsed.data.priceDollars * 100),
          perNight: parsed.data.perNight,
          isActive: parsed.data.isActive,
        },
      });
      return NextResponse.json({ addOn }, { status: 201 });
    }

    if (json.kind === "promo") {
      const parsed = promoCodeSchema.safeParse(json);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid promo code fields." },
          { status: 400 }
        );
      }
      const discountValue =
        parsed.data.discountType === "PERCENTAGE"
          ? Math.min(100, Math.round(parsed.data.discountValue))
          : Math.round(parsed.data.discountValue * 100);

      const promoCode = await prisma.promoCode.create({
        data: {
          code: parsed.data.code,
          description: parsed.data.description || null,
          discountType: parsed.data.discountType,
          discountValue,
          expiresAt: parsed.data.expiresAt
            ? new Date(`${parsed.data.expiresAt}T23:59:59.000Z`)
            : null,
          maxUses: parsed.data.maxUses || null,
          isActive: parsed.data.isActive,
        },
      });
      return NextResponse.json({ promoCode }, { status: 201 });
    }

    return NextResponse.json({ error: "Unsupported offer kind." }, { status: 400 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("POST /api/admin/offers error:", error);
    return NextResponse.json(
      { error: "Failed to save offer (code may already exist)." },
      { status: 500 }
    );
  }
}
