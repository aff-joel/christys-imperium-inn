import React from "react";
import { prisma } from "@/lib/prisma";
import { getHotelSettings } from "@/lib/settings";
import { isPaystackConfigured } from "@/lib/paystack";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CheckoutClient } from "@/components/CheckoutClient";

export const dynamic = "force-dynamic";

function offsetISO(days: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{
    room?: string;
    checkIn?: string;
    checkOut?: string;
    guests?: string;
    cancelled?: string;
  }>;
}) {
  const params = await searchParams;

  let rooms: Awaited<ReturnType<typeof prisma.room.findMany>> = [];
  let addOns: Awaited<ReturnType<typeof prisma.addOn.findMany>> = [];
  let dbError = false;

  try {
    const [fetchedRooms, fetchedAddOns] = await Promise.all([
      prisma.room.findMany({
        where: { isActive: true, isMaintenance: false },
        orderBy: { nightlyRate: "asc" },
      }),
      prisma.addOn.findMany({
        where: { isActive: true },
        orderBy: { price: "asc" },
      }),
    ]);
    rooms = fetchedRooms;
    addOns = fetchedAddOns;
  } catch (err) {
    console.error("BookPage DB error:", err);
    dbError = true;
  }

  const settings = await getHotelSettings();
  const initialRoom =
    rooms.find((r) => r.slug === params.room) || rooms[0] || null;

  return (
    <div className="min-h-screen bg-ivory-50 text-charcoal-900">
      <Navbar hotelName={settings.hotelName} />

      <main className="mx-auto max-w-7xl px-4 pb-20 pt-28 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bronze-600">
            Direct Reservation
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-charcoal-900">
            Complete Your Stay
          </h1>
        </div>

        {dbError ? (
          <div className="rounded-2xl border border-amber-300 bg-amber-50 p-6 text-sm text-amber-950">
            <p className="font-semibold">Unable to load booking engine.</p>
            <p className="mt-1">
              Check your database connection (<code className="font-mono">DATABASE_URL</code>)
              and ensure tables are pushed and seeded.
            </p>
          </div>
        ) : (
          <CheckoutClient
            rooms={rooms}
            addOns={addOns}
            initialRoomId={initialRoom?.id || ""}
            initialCheckIn={params.checkIn || offsetISO(1)}
            initialCheckOut={params.checkOut || offsetISO(4)}
            initialGuests={Math.max(1, Number(params.guests || "2"))}
            taxRatePercent={settings.taxRatePercent}
            serviceFeeFlat={settings.serviceFeeFlat}
            currencySymbol={settings.currencySymbol}
            paystackConfigured={isPaystackConfigured()}
            cancelled={params.cancelled === "1"}
          />
        )}
      </main>

      <Footer
        hotelName={settings.hotelName}
        contactEmail={settings.contactEmail}
        contactPhone={settings.contactPhone}
        location={settings.location}
      />
    </div>
  );
}
