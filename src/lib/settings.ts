import { prisma } from "@/lib/prisma";
import type { HotelSettings } from "@prisma/client";

export const DEFAULT_HOTEL_SETTINGS: HotelSettings = {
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
  updatedAt: new Date(0),
};

export async function getHotelSettings(): Promise<HotelSettings> {
  try {
    const existing = await prisma.hotelSettings.findUnique({
      where: { id: "default" },
    });
    if (existing) return existing;

    return await prisma.hotelSettings.create({
      data: {
        id: "default",
        hotelName: DEFAULT_HOTEL_SETTINGS.hotelName,
        location: DEFAULT_HOTEL_SETTINGS.location,
        tagline: DEFAULT_HOTEL_SETTINGS.tagline,
        taxRatePercent: DEFAULT_HOTEL_SETTINGS.taxRatePercent,
        serviceFeeFlat: DEFAULT_HOTEL_SETTINGS.serviceFeeFlat,
        checkInTime: DEFAULT_HOTEL_SETTINGS.checkInTime,
        checkOutTime: DEFAULT_HOTEL_SETTINGS.checkOutTime,
        contactEmail: DEFAULT_HOTEL_SETTINGS.contactEmail,
        contactPhone: DEFAULT_HOTEL_SETTINGS.contactPhone,
        currencySymbol: DEFAULT_HOTEL_SETTINGS.currencySymbol,
        currencyCode: DEFAULT_HOTEL_SETTINGS.currencyCode,
      },
    });
  } catch (error) {
    console.error("getHotelSettings fallback activated:", error);
    return DEFAULT_HOTEL_SETTINGS;
  }
}
