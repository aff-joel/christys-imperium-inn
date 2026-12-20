import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { getHotelSettings } from "@/lib/settings";
import { settingsSchema } from "@/lib/validators";

export async function GET() {
  try {
    await requireAdmin();
    const settings = await getHotelSettings();
    return NextResponse.json({ settings });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("GET /api/admin/settings error:", error);
    return NextResponse.json(
      { error: "Failed to load settings." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireAdmin(["ADMIN"]);
    const json = await request.json();
    const parsed = settingsSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid settings values." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const settings = await prisma.hotelSettings.upsert({
      where: { id: "default" },
      update: {
        hotelName: d.hotelName,
        location: d.location,
        tagline: d.tagline,
        taxRatePercent: d.taxRatePercent,
        serviceFeeFlat: Math.round(d.serviceFeeDollars * 100),
        checkInTime: d.checkInTime,
        checkOutTime: d.checkOutTime,
        contactEmail: d.contactEmail,
        contactPhone: d.contactPhone,
        currencySymbol: d.currencySymbol,
        currencyCode: d.currencyCode,
      },
      create: {
        id: "default",
        hotelName: d.hotelName,
        location: d.location,
        tagline: d.tagline,
        taxRatePercent: d.taxRatePercent,
        serviceFeeFlat: Math.round(d.serviceFeeDollars * 100),
        checkInTime: d.checkInTime,
        checkOutTime: d.checkOutTime,
        contactEmail: d.contactEmail,
        contactPhone: d.contactPhone,
        currencySymbol: d.currencySymbol,
        currencyCode: d.currencyCode,
      },
    });

    return NextResponse.json({ settings });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("PATCH /api/admin/settings error:", error);
    return NextResponse.json(
      { error: "Failed to save hotel settings." },
      { status: 500 }
    );
  }
}
