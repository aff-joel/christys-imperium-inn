import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { roomSchema } from "@/lib/validators";

export async function GET() {
  try {
    await requireAdmin();
    const rooms = await prisma.room.findMany({
      include: {
        blockedDates: { orderBy: { startDate: "asc" } },
        _count: { select: { bookings: true } },
      },
      orderBy: { createdAt: "asc" },
    });
    return NextResponse.json({ rooms });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("GET /api/admin/rooms error:", error);
    return NextResponse.json(
      { error: "Failed to load rooms." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(["ADMIN"]);
    const json = await request.json();
    const parsed = roomSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid room fields." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const room = await prisma.room.create({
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

    return NextResponse.json({ room }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("POST /api/admin/rooms error:", error);
    return NextResponse.json(
      { error: "Failed to create room (slug may already exist)." },
      { status: 500 }
    );
  }
}
