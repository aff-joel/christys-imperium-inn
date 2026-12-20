import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BedDouble,
  Maximize2,
  Users,
  CheckCircle2,
  ShieldAlert,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getHotelSettings } from "@/lib/settings";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { RoomDetailBookingWidget } from "@/components/RoomDetailBookingWidget";
import { formatMoney } from "@/lib/pricing";

export const dynamic = "force-dynamic";

function offsetISO(days: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export default async function RoomDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ checkIn?: string; checkOut?: string; guests?: string }>;
}) {
  const { slug } = await params;
  const query = await searchParams;

  let room = null;
  try {
    room = await prisma.room.findUnique({ where: { slug } });
  } catch (err) {
    console.error("RoomDetailPage DB error:", err);
  }
  const settings = await getHotelSettings();

  if (!room || !room.isActive) {
    notFound();
  }

  const checkIn = query.checkIn || offsetISO(1);
  const checkOut = query.checkOut || offsetISO(4);
  const guests = Number(query.guests || "2");

  const gallery = room.images.length
    ? room.images
    : ["/images/room-ocean-suite.jpg"];

  return (
    <div className="min-h-screen bg-ivory-50 text-charcoal-900">
      <Navbar hotelName={settings.hotelName} />

      <main className="mx-auto max-w-7xl px-4 pb-20 pt-28 sm:px-6 lg:px-8">
        <Link
          href="/rooms"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-charcoal-700 hover:text-bronze-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to All Suites
        </Link>

        {/* Header */}
        <div className="mt-5 flex flex-col justify-between gap-4 border-b border-ivory-300 pb-6 md:flex-row md:items-end">
          <div>
            <div className="flex flex-wrap gap-2">
              {room.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-full bg-ivory-200 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-bronze-700"
                >
                  {t}
                </span>
              ))}
            </div>
            <h1 className="mt-3 font-serif text-3xl font-semibold text-charcoal-900 sm:text-5xl">
              {room.title}
            </h1>
            {room.subtitle && (
              <p className="mt-2 text-base text-charcoal-700">
                {room.subtitle}
              </p>
            )}
          </div>
          <div className="text-left md:text-right">
            <p className="text-xs uppercase tracking-[0.18em] text-charcoal-500">
              Nightly Rate
            </p>
            <p className="font-serif text-3xl font-semibold text-bronze-600">
              {formatMoney(room.nightlyRate, settings.currencySymbol)}
            </p>
          </div>
        </div>

        {/* Photo Gallery */}
        <div className="mt-8 grid gap-4 md:grid-cols-12">
          <div className="overflow-hidden rounded-2xl border border-ivory-300 md:col-span-8">
            <img
              src={gallery[0]}
              alt={room.title}
              className="aspect-[16/10] h-full w-full object-cover"
            />
          </div>
          <div className="grid grid-cols-2 gap-4 md:col-span-4 md:grid-cols-1">
            {(gallery.slice(1, 3).length ? gallery.slice(1, 3) : [gallery[0]]).map(
              (img, idx) => (
                <div
                  key={idx}
                  className="overflow-hidden rounded-2xl border border-ivory-300"
                >
                  <img
                    src={img}
                    alt={`${room.title} view ${idx + 2}`}
                    className="aspect-[16/10] h-full w-full object-cover"
                  />
                </div>
              )
            )}
          </div>
        </div>

        {/* Details + Interactive Booking Widget */}
        <div className="mt-12 grid gap-12 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-7">
            <div className="flex flex-wrap gap-6 rounded-2xl border border-ivory-300 bg-white p-5 text-sm">
              <span className="inline-flex items-center gap-2">
                <Maximize2 className="h-4 w-4 text-bronze-500" />
                <strong>{room.squareFeet}</strong> sq ft
              </span>
              <span className="inline-flex items-center gap-2">
                <BedDouble className="h-4 w-4 text-bronze-500" />
                <strong>{room.bedType}</strong>
              </span>
              <span className="inline-flex items-center gap-2">
                <Users className="h-4 w-4 text-bronze-500" />
                Up to <strong>{room.maxOccupancy}</strong> guests
              </span>
            </div>

            <div>
              <h2 className="font-serif text-2xl font-semibold">
                The Sanctuary
              </h2>
              <p className="mt-3 leading-relaxed text-charcoal-700">
                {room.description}
              </p>
            </div>

            <div>
              <h2 className="font-serif text-2xl font-semibold">
                Suite Amenities
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {room.amenities.map((am) => (
                  <div
                    key={am}
                    className="flex items-center gap-2.5 rounded-xl border border-ivory-200 bg-white px-4 py-3 text-sm text-charcoal-800"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-bronze-500" />
                    <span>{am}</span>
                  </div>
                ))}
              </div>
            </div>

            {room.houseRules.length > 0 && (
              <div>
                <h2 className="font-serif text-2xl font-semibold">
                  House Rules & Arrival Notes
                </h2>
                <ul className="mt-4 space-y-2.5 rounded-2xl border border-ivory-300 bg-ivory-100/70 p-6 text-sm text-charcoal-700">
                  {room.houseRules.map((rule) => (
                    <li key={rule} className="flex items-start gap-2.5">
                      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-bronze-600" />
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div id="booking-widget" className="lg:col-span-5">
            <RoomDetailBookingWidget
              room={room}
              taxRatePercent={settings.taxRatePercent}
              serviceFeeFlat={settings.serviceFeeFlat}
              currencySymbol={settings.currencySymbol}
              initialCheckIn={checkIn}
              initialCheckOut={checkOut}
              initialGuests={guests}
            />
          </div>
        </div>
      </main>

      {/* Mobile Floating Reserve Bar */}
      <div className="no-print fixed inset-x-0 bottom-[58px] z-30 border-t border-ivory-300 bg-ivory-50/95 px-4 py-2.5 backdrop-blur-md lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-serif text-lg font-semibold text-charcoal-900">
              {formatMoney(room.nightlyRate, settings.currencySymbol)}
              <span className="font-sans text-xs font-normal text-charcoal-500">
                {" "}
                / night
              </span>
            </p>
            <p className="text-[11px] text-bronze-700">Best direct rate</p>
          </div>
          <a
            href="#booking-widget"
            className="luxury-btn-bronze px-5 py-2.5 text-xs uppercase tracking-[0.14em]"
          >
            Select Dates
          </a>
        </div>
      </div>

      <Footer
        hotelName={settings.hotelName}
        contactEmail={settings.contactEmail}
        contactPhone={settings.contactPhone}
        location={settings.location}
      />
    </div>
  );
}
