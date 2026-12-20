import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { roomSchema } from "@/lib/validators";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin(["ADMIN"]);
    const { id } = await context.params;
    const json = await request.json();

    // Support quick toggle updates OR full room edit
    if (
      Object.keys(json).every((k) =>
        ["isActive", "isMaintenance", "featured"].includes(k)
      )
    ) {
      const room = await prisma.room.update({
        where: { id },
        data: json,
        include: { blockedDates: true },
      });
      return NextResponse.json({ room });
    }

    const parsed = roomSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid room fields." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const room = await prisma.room.update({
      where: { id },
      data: {
        title: d.title,
        slug: d.slug,
        subtitle: d.subtitle || null,
        description: d.description,
        category: d.category,
        tags: d.tags,
        nightlyRate: Math.round(d.nightlyRateDollars * 100),
        squareFeet: d.squareFeet,
        bedType: d.bedType,
        maxOccupancy: d.maxOccupancy,
        amenities: d.amenities,
        houseRules: d.houseRules,
        images: d.images,
        featured: d.featured,
        isActive: d.isActive,
        isMaintenance: d.isMaintenance,
      },
      include: { blockedDates: true },
    });

    return NextResponse.json({ room });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("PATCH /api/admin/rooms/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update room." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin(["ADMIN"]);
    const { id } = await context.params;

    const bookingCount = await prisma.booking.count({ where: { roomId: id } });
    if (bookingCount > 0) {
      return NextResponse.json(
        {
          error:
            "This room has historical bookings. Set it to Inactive instead of deleting to preserve financial records.",
        },
        { status: 409 }
      );
    }

    await prisma.room.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("DELETE /api/admin/rooms/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete room." },
      { status: 500 }
    );
  }
}
