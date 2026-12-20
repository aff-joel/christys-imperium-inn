"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, Users, Search } from "lucide-react";

function toDateInput(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

interface BookingSearchBarProps {
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialGuests?: number;
  compact?: boolean;
}

export function BookingSearchBar({
  initialCheckIn,
  initialCheckOut,
  initialGuests = 2,
  compact = false,
}: BookingSearchBarProps) {
  const router = useRouter();
  const today = toDateInput(0);
  const [checkIn, setCheckIn] = useState(initialCheckIn || toDateInput(1));
  const [checkOut, setCheckOut] = useState(initialCheckOut || toDateInput(4));
  const [guests, setGuests] = useState(initialGuests);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams({
      checkIn,
      checkOut,
      guests: String(guests),
    });
    router.push(`/rooms?${params.toString()}`);
  }

  return (
    <form
      onSubmit={handleSearch}
      className={`rounded-2xl border border-ivory-300/90 bg-ivory-50/95 shadow-xl backdrop-blur-md ${
        compact ? "p-3.5 sm:p-4" : "p-4 sm:p-5"
      }`}
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:items-end">
        <div className="min-w-0">
          <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-charcoal-700">
            <CalendarDays className="h-3.5 w-3.5 text-bronze-500" />
            Check-In
          </label>
          <input
            type="date"
            required
            min={today}
            value={checkIn}
            onChange={(e) => {
              const nextIn = e.target.value;
              setCheckIn(nextIn);
              if (nextIn >= checkOut) {
                const d = new Date(nextIn);
                d.setDate(d.getDate() + 1);
                setCheckOut(d.toISOString().slice(0, 10));
              }
            }}
            className="luxury-input"
          />
        </div>

        <div className="min-w-0">
          <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-charcoal-700">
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

        <div className="col-span-2 sm:col-span-1">
          <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-charcoal-700">
            <Users className="h-3.5 w-3.5 text-bronze-500" />
            Guests
          </label>
          <select
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            className="luxury-input"
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? "Guest" : "Guests"}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className="luxury-btn-primary col-span-2 w-full text-xs uppercase tracking-[0.16em] sm:col-span-1"
        >
          <Search className="h-4 w-4" />
          Search Rooms
        </button>
      </div>
    </form>
  );
}
