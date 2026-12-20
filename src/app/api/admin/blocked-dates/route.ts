import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { blockedDateSchema } from "@/lib/validators";
import { parseUtcDate, calculateNights } from "@/lib/availability";

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const json = await request.json();
    const parsed = blockedDateSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid date block." },
        { status: 400 }
      );
    }

    const startDate = parseUtcDate(parsed.data.startDate);
    const endDate = parseUtcDate(parsed.data.endDate);

    if (calculateNights(startDate, endDate) < 1) {
      return NextResponse.json(
        { error: "End date must be after start date." },
        { status: 400 }
      );
    }

    const blockedDate = await prisma.blockedDate.create({
      data: {
        roomId: parsed.data.roomId,
        startDate,
        endDate,
        reason: parsed.data.reason,
      },
    });

    return NextResponse.json({ blockedDate }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("POST /api/admin/blocked-dates error:", error);
    return NextResponse.json(
      { error: "Failed to block dates." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing block id." }, { status: 400 });
    }

    await prisma.blockedDate.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("DELETE /api/admin/blocked-dates error:", error);
    return NextResponse.json(
      { error: "Failed to remove blocked dates." },
      { status: 500 }
    );
  }
}
