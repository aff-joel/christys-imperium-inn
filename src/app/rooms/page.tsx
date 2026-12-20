import React from "react";
import { prisma } from "@/lib/prisma";
import { getHotelSettings } from "@/lib/settings";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { RoomsExplorer, type RoomItem } from "@/components/RoomsExplorer";

export const dynamic = "force-dynamic";

function offsetISO(days: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export default async function RoomsPage({
  searchParams,
}: {
  searchParams: Promise<{ checkIn?: string; checkOut?: string; guests?: string }>;
}) {
  const params = await searchParams;
  const checkIn = params.checkIn || offsetISO(1);
  const checkOut = params.checkOut || offsetISO(4);
  const guests = Math.max(1, Number(params.guests || "2"));

  let rooms: RoomItem[] = [];
  let dbError = false;

  try {
    rooms = await prisma.room.findMany({
      where: { isActive: true, isMaintenance: false },
      orderBy: [{ featured: "desc" }, { nightlyRate: "asc" }],
    });
  } catch (err) {
    console.error("RoomsPage DB error:", err);
    dbError = true;
  }

  const settings = await getHotelSettings();

  return (
    <div className="min-h-screen bg-ivory-50 text-charcoal-900">
      <Navbar hotelName={settings.hotelName} />

      <main className="mx-auto max-w-7xl px-4 pb-20 pt-28 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bronze-600">
            Accommodations • Anomabo
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-charcoal-900 sm:text-5xl">
            Rooms & Suites
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-charcoal-700 sm:text-base">
            Every reservation checks live inventory to guarantee your sanctuary
            is exclusively reserved for your Anomabo stay.
          </p>
        </div>

        {dbError ? (
          <div className="rounded-2xl border border-amber-300 bg-amber-50 p-6 text-sm text-amber-950">
            <p className="font-semibold">Database connection is initializing.</p>
            <p className="mt-1">
              Ensure <code className="font-mono">DATABASE_URL</code> and{" "}
              <code className="font-mono">DIRECT_URL</code> are set in your
              environment and run{" "}
              <code className="font-mono">npx prisma db push && npm run db:seed</code>.
            </p>
          </div>
        ) : (
          <RoomsExplorer
            initialRooms={rooms}
            initialCheckIn={checkIn}
            initialCheckOut={checkOut}
            initialGuests={guests}
            currencySymbol={settings.currencySymbol}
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
