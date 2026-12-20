"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  BedDouble,
  Maximize2,
  Users,
  CalendarDays,
  Check,
  Sparkles,
  Loader2,
} from "lucide-react";
import { formatMoney } from "@/lib/pricing";

export interface RoomItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string;
  category: string;
  tags: string[];
  nightlyRate: number;
  squareFeet: number;
  bedType: string;
  maxOccupancy: number;
  amenities: string[];
  images: string[];
}

const VIBE_FILTERS = ["All", "Ocean View", "Suite", "Work-Friendly", "Family"];

export function RoomsExplorer({
  initialRooms,
  initialCheckIn,
  initialCheckOut,
  initialGuests,
  currencySymbol = "$",
}: {
  initialRooms: RoomItem[];
  initialCheckIn: string;
  initialCheckOut: string;
  initialGuests: number;
  currencySymbol?: string;
}) {
  const [rooms, setRooms] = useState<RoomItem[]>(initialRooms);
  const [checkIn, setCheckIn] = useState(initialCheckIn);
  const [checkOut, setCheckOut] = useState(initialCheckOut);
  const [guests, setGuests] = useState(initialGuests);
  const [activeTag, setActiveTag] = useState("All");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const today = new Date().toISOString().slice(0, 10);

  const fetchFilteredRooms = useCallback(
    async (
      nextIn: string,
      nextOut: string,
      nextGuests: number,
      nextTag: string
    ) => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (nextIn && nextOut) {
          params.set("checkIn", nextIn);
          params.set("checkOut", nextOut);
        }
        params.set("guests", String(nextGuests));
        if (nextTag && nextTag !== "All") {
          params.set("tag", nextTag);
        }

        const res = await fetch(`/api/rooms?${params.toString()}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Unable to filter rooms.");
        setRooms(data.rooms);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load rooms.");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchFilteredRooms(checkIn, checkOut, guests, activeTag);
  }, [checkIn, checkOut, guests, activeTag, fetchFilteredRooms]);

  const nights =
    checkIn && checkOut
      ? Math.max(
          1,
          Math.round(
            (new Date(checkOut).getTime() - new Date(checkIn).getTime()) /
              (1000 * 60 * 60 * 24)
          )
        )
      : 1;

  return (
    <div className="space-y-8">
      {/* Live Availability & Vibe Filter Bar */}
      <div className="rounded-2xl border border-ivory-300 bg-white p-4 shadow-sm sm:p-5">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          <div className="min-w-0">
            <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-charcoal-700">
              <CalendarDays className="h-3.5 w-3.5 text-bronze-500" />
              Check-In
            </label>
            <input
              type="date"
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

          <div className="min-w-0">
            <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-charcoal-700">
              <CalendarDays className="h-3.5 w-3.5 text-bronze-500" />
              Check-Out
            </label>
            <input
              type="date"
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

          <div className="col-span-2 flex flex-col justify-end sm:col-span-1">
            <div className="rounded-lg border border-ivory-200 bg-ivory-100/70 px-3.5 py-2.5 text-xs text-charcoal-700">
              Showing real-time availability for{" "}
              <span className="font-semibold text-charcoal-900">
                {nights} {nights === 1 ? "night" : "nights"}
              </span>
              .
            </div>
          </div>
        </div>

        <div className="no-scrollbar mt-4 flex items-center gap-2 overflow-x-auto border-t border-ivory-200 pt-4 pb-1">
          <span className="mr-1 inline-flex shrink-0 items-center gap-1 text-xs font-medium text-charcoal-500">
            <Sparkles className="h-3.5 w-3.5 text-bronze-500" />
            Vibe:
          </span>
          {VIBE_FILTERS.map((tag) => {
            const selected = activeTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setActiveTag(tag)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-medium transition ${
                  selected
                    ? "bg-charcoal-900 text-ivory-50"
                    : "border border-ivory-300 bg-ivory-50 text-charcoal-700 hover:border-bronze-400"
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20 text-charcoal-600">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-bronze-500" />
          Checking Anomabo suite availability...
        </div>
      ) : rooms.length === 0 ? (
        <div className="rounded-2xl border border-ivory-300 bg-white p-12 text-center">
          <h3 className="font-serif text-2xl font-semibold text-charcoal-900">
            No Suites Available for Selected Dates
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-charcoal-700">
            Try adjusting your check-in/check-out dates, lowering guest count,
            or clearing the vibe filter to view all sanctuaries.
          </p>
          <button
            onClick={() => setActiveTag("All")}
            className="luxury-btn-outline mt-5"
          >
            Reset Vibe Filter
          </button>
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-2">
          {rooms.map((room) => {
            const detailHref = `/rooms/${room.slug}?checkIn=${encodeURIComponent(
              checkIn
            )}&checkOut=${encodeURIComponent(checkOut)}&guests=${guests}`;

            return (
              <div
                key={room.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-ivory-300 bg-white shadow-sm transition hover:shadow-lg"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-ivory-200">
                  <img
                    src={room.images[0] || "/images/room-ocean-suite.jpg"}
                    alt={room.title}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <div className="absolute left-4 top-4 flex flex-wrap gap-1.5">
                    {room.tags.map((t) => (
                      <span
                        key={t}
                        className="rounded-full bg-ivory-50/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-charcoal-900 backdrop-blur-sm"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="font-serif text-2xl font-semibold text-charcoal-900">
                        {room.title}
                      </h2>
                      {room.subtitle && (
                        <p className="mt-1 text-sm text-charcoal-700">
                          {room.subtitle}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-semibold text-bronze-600">
                        {formatMoney(room.nightlyRate, currencySymbol)}
                      </p>
                      <p className="text-[11px] uppercase tracking-wider text-charcoal-500">
                        per night
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-4 border-y border-ivory-200 py-3 text-xs text-charcoal-700">
                    <span className="inline-flex items-center gap-1.5">
                      <Maximize2 className="h-3.5 w-3.5 text-bronze-500" />
                      {room.squareFeet} sq ft
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <BedDouble className="h-3.5 w-3.5 text-bronze-500" />
                      {room.bedType}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-bronze-500" />
                      Max {room.maxOccupancy} guests
                    </span>
                  </div>

                  <ul className="mt-4 grid grid-cols-1 gap-1.5 text-xs text-charcoal-700 sm:grid-cols-2">
                    {room.amenities.slice(0, 4).map((am) => (
                      <li key={am} className="flex items-center gap-1.5">
                        <Check className="h-3.5 w-3.5 shrink-0 text-bronze-500" />
                        <span className="truncate">{am}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto flex items-center justify-between gap-3 pt-6">
                    <span className="text-xs text-charcoal-500">
                      Est. {nights} {nights === 1 ? "night" : "nights"}:{" "}
                      <strong className="text-charcoal-900">
                        {formatMoney(room.nightlyRate * nights, currencySymbol)}
                      </strong>{" "}
                      + taxes
                    </span>
                    <Link
                      href={detailHref}
                      className="luxury-btn-primary px-5 py-2.5 text-xs uppercase tracking-[0.14em]"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
