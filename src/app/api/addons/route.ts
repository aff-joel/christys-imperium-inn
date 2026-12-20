import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getHotelSettings } from "@/lib/settings";

export async function GET() {
  try {
    const [addOns, settings] = await Promise.all([
      prisma.addOn.findMany({
        where: { isActive: true },
        orderBy: { price: "asc" },
      }),
      getHotelSettings(),
    ]);

    return NextResponse.json({ addOns, settings });
  } catch (error) {
    console.error("GET /api/addons error:", error);
    return NextResponse.json(
      { error: "Unable to load add-ons." },
      { status: 500 }
    );
  }
}
