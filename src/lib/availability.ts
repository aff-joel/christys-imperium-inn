import type { PrismaClient, Prisma } from "@prisma/client";

export function parseUtcDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 0, 0, 0, 0));
}

export function calculateNights(checkIn: Date, checkOut: Date): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.round((checkOut.getTime() - checkIn.getTime()) / msPerDay);
}

export function formatDateISO(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toISOString().slice(0, 10);
}

export function formatDateDisplay(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export async function isRoomAvailable(
  db: PrismaClient | Prisma.TransactionClient,
  roomId: string,
  checkIn: Date,
  checkOut: Date,
  excludeBookingId?: string
): Promise<{ available: boolean; reason?: string }> {
  const room = await db.room.findUnique({
    where: { id: roomId },
    select: { isActive: true, isMaintenance: true },
  });

  if (!room || !room.isActive) {
    return { available: false, reason: "This room is currently unavailable." };
  }
  if (room.isMaintenance) {
    return {
      available: false,
      reason: "This room is undergoing scheduled maintenance.",
    };
  }

  // Overlap rule: existing.checkIn < requested.checkOut AND existing.checkOut > requested.checkIn
  const overlappingBooking = await db.booking.findFirst({
    where: {
      roomId,
      ...(excludeBookingId ? { id: { not: excludeBookingId } } : {}),
      status: { in: ["PENDING", "CONFIRMED", "CHECKED_IN"] },
      AND: [{ checkIn: { lt: checkOut } }, { checkOut: { gt: checkIn } }],
    },
    select: { id: true },
  });

  if (overlappingBooking) {
    return {
      available: false,
      reason: "Selected dates overlap with an existing reservation.",
    };
  }

  const overlappingBlock = await db.blockedDate.findFirst({
    where: {
      roomId,
      AND: [{ startDate: { lt: checkOut } }, { endDate: { gt: checkIn } }],
    },
    select: { id: true, reason: true },
  });

  if (overlappingBlock) {
    return {
      available: false,
      reason: `Room unavailable during selected dates (${overlappingBlock.reason}).`,
    };
  }

  return { available: true };
}
