"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, Users, ArrowRight, ShieldCheck } from "lucide-react";
import { calculateBookingPricing, formatMoney } from "@/lib/pricing";

export function RoomDetailBookingWidget({
  room,
  taxRatePercent,
  serviceFeeFlat,
  currencySymbol,
  initialCheckIn,
  initialCheckOut,
  initialGuests,
}: {
  room: {
    id: string;
    slug: string;
    title: string;
    nightlyRate: number;
    maxOccupancy: number;
  };
  taxRatePercent: number;
  serviceFeeFlat: number;
  currencySymbol: string;
  initialCheckIn: string;
  initialCheckOut: string;
  initialGuests: number;
}) {
  const router = useRouter();
  const today = new Date().toISOString().slice(0, 10);
  const [checkIn, setCheckIn] = useState(initialCheckIn);
  const [checkOut, setCheckOut] = useState(initialCheckOut);
  const [guests, setGuests] = useState(
    Math.min(room.maxOccupancy, Math.max(1, initialGuests))
  );

  const nights = Math.max(
    1,
    Math.round(
      (new Date(checkOut).getTime() - new Date(checkIn).getTime()) /
        (1000 * 60 * 60 * 24)
    )
  );

  const pricing = calculateBookingPricing({
    nightlyRateCents: room.nightlyRate,
    nights,
    addOns: [],
    promo: null,
    taxRatePercent,
    serviceFeeFlatCents: serviceFeeFlat,
  });

  function handleProceed(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams({
      room: room.slug,
      checkIn,
      checkOut,
      guests: String(guests),
    });
    router.push(`/book?${params.toString()}`);
  }

  return (
    <form
      onSubmit={handleProceed}
      className="sticky top-28 rounded-2xl border border-ivory-300 bg-white p-6 shadow-md"
    >
      <div className="flex items-baseline justify-between border-b border-ivory-200 pb-4">
        <div>
          <span className="font-serif text-3xl font-semibold text-charcoal-900">
            {formatMoney(room.nightlyRate, currencySymbol)}
          </span>
          <span className="text-sm text-charcoal-500"> / night</span>
        </div>
        <span className="rounded-full bg-ivory-100 px-3 py-1 text-xs font-medium text-bronze-700">
          Best Direct Rate
        </span>
      </div>

      <div className="mt-5 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-charcoal-700">
              <CalendarDays className="h-3.5 w-3.5 text-bronze-500" />
              Check-In
            </label>
            <input
              type="date"
              required
              min={today}
              value={checkIn}
              onChange={(e) => {
                const v = e.target.value;
                setCheckIn(v);
                if (v >= checkOut) {
                  const d = new Date(v);
                  d.setDate(d.getDate() + 1);
                  setCheckOut(d.toISOString().slice(0, 10));
                }
              }}
              className="luxury-input"
            />
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-charcoal-700">
              <CalendarDays className="h-3.5 w-3.5 text-bronze-500" />
              Check-Out
            </label>
            <input
              type="date"
              required
              min={checkIn}
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="luxury-input"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-charcoal-700">
            <Users className="h-3.5 w-3.5 text-bronze-500" />
            Guests
          </label>
          <select
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            className="luxury-input"
          >
            {Array.from({ length: room.maxOccupancy }, (_, i) => i + 1).map(
              (n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "Guest" : "Guests"}
                </option>
              )
            )}
          </select>
        </div>
      </div>

      {/* Transparent Pricing Breakdown */}
      <div className="mt-6 space-y-2.5 border-t border-ivory-200 pt-4 text-sm">
        <div className="flex justify-between text-charcoal-700">
          <span>
            {formatMoney(room.nightlyRate, currencySymbol)} × {nights}{" "}
            {nights === 1 ? "night" : "nights"}
          </span>
          <span>{formatMoney(pricing.roomSubtotal, currencySymbol)}</span>
        </div>
        <div className="flex justify-between text-charcoal-700">
          <span>Hospitality Taxes ({taxRatePercent}%)</span>
          <span>{formatMoney(pricing.taxAmount, currencySymbol)}</span>
        </div>
        <div className="flex justify-between text-charcoal-700">
          <span>Resort Service Fee</span>
          <span>{formatMoney(pricing.serviceFee, currencySymbol)}</span>
        </div>
        <div className="flex justify-between border-t border-ivory-200 pt-3 text-base font-semibold text-charcoal-900">
          <span>Estimated Total</span>
          <span>{formatMoney(pricing.totalAmount, currencySymbol)}</span>
        </div>
      </div>

      <button
        type="submit"
        className="luxury-btn-primary mt-6 w-full text-xs uppercase tracking-[0.16em]"
      >
        Reserve This Suite
        <ArrowRight className="h-4 w-4" />
      </button>

      <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-charcoal-500">
        <ShieldCheck className="h-4 w-4 text-bronze-500" />
        Pay online via Paystack or settle at hotel check-in
      </p>
    </form>
  );
}
