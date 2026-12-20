import { prisma } from "@/lib/prisma";
import type { HotelSettings } from "@prisma/client";

export async function getHotelSettings(): Promise<HotelSettings> {
  const existing = await prisma.hotelSettings.findUnique({
    where: { id: "default" },
  });
  if (existing) return existing;

  return prisma.hotelSettings.create({
    data: {
      id: "default",
      hotelName: "Christy's Imperium Inn",
      location: "Anomabo, Central Region, Ghana",
      tagline: "Coastal Serenity, Timeless Heritage",
      taxRatePercent: 12.5,
      serviceFeeFlat: 2500,
      checkInTime: "15:00",
      checkOutTime: "11:00",
      contactEmail: "concierge@christysimperium.com",
      contactPhone: "+233 30 294 8810",
      currencySymbol: "$",
      currencyCode: "ghs",
    },
  });
}
