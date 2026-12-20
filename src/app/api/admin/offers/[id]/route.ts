import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin(["ADMIN"]);
    const { id } = await context.params;
    const json = await request.json();

    if (json.kind === "addon") {
      const addOn = await prisma.addOn.update({
        where: { id },
        data: {
          ...(json.isActive !== undefined ? { isActive: Boolean(json.isActive) } : {}),
          ...(json.name !== undefined ? { name: String(json.name) } : {}),
          ...(json.description !== undefined
            ? { description: String(json.description) }
            : {}),
          ...(json.priceDollars !== undefined
            ? { price: Math.round(Number(json.priceDollars) * 100) }
            : {}),
          ...(json.perNight !== undefined ? { perNight: Boolean(json.perNight) } : {}),
        },
      });
      return NextResponse.json({ addOn });
    }

    if (json.kind === "promo") {
      const promoCode = await prisma.promoCode.update({
        where: { id },
        data: {
          ...(json.isActive !== undefined ? { isActive: Boolean(json.isActive) } : {}),
        },
      });
      return NextResponse.json({ promoCode });
    }

    return NextResponse.json({ error: "Invalid offer kind." }, { status: 400 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("PATCH /api/admin/offers/[id] error:", error);
    return NextResponse.json({ error: "Failed to update offer." }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin(["ADMIN"]);
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const kind = searchParams.get("kind");

    if (kind === "addon") {
      const used = await prisma.bookingAddOn.count({ where: { addOnId: id } });
      if (used > 0) {
        await prisma.addOn.update({ where: { id }, data: { isActive: false } });
        return NextResponse.json({ deactivated: true });
      }
      await prisma.addOn.delete({ where: { id } });
      return NextResponse.json({ deleted: true });
    }

    if (kind === "promo") {
      const used = await prisma.booking.count({ where: { promoCodeId: id } });
      if (used > 0) {
        await prisma.promoCode.update({ where: { id }, data: { isActive: false } });
        return NextResponse.json({ deactivated: true });
      }
      await prisma.promoCode.delete({ where: { id } });
      return NextResponse.json({ deleted: true });
    }

    return NextResponse.json({ error: "Missing offer kind." }, { status: 400 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("DELETE /api/admin/offers/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete offer." }, { status: 500 });
  }
}
