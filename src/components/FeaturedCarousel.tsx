"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  BedDouble,
  Maximize2,
  Users,
  ArrowRight,
} from "lucide-react";
import { formatMoney } from "@/lib/pricing";

export interface FeaturedRoomItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  category: string;
  nightlyRate: number;
  squareFeet: number;
  bedType: string;
  maxOccupancy: number;
  amenities: string[];
  images: string[];
}

export function FeaturedCarousel({
  rooms,
  currencySymbol = "$",
}: {
  rooms: FeaturedRoomItem[];
  currencySymbol?: string;
}) {
  const [index, setIndex] = useState(0);

  if (!rooms.length) return null;

  const visibleCount = Math.min(3, rooms.length);
  const prev = () => setIndex((i) => (i - 1 + rooms.length) % rooms.length);
  const next = () => setIndex((i) => (i + 1) % rooms.length);

  const ordered = Array.from({ length: visibleCount }, (_, offset) => {
    return rooms[(index + offset) % rooms.length];
  });

  const renderCard = (room: FeaturedRoomItem, mobileSnap = false) => (
    <div
      key={`${room.id}-${mobileSnap ? "mob" : "desk"}`}
      className={`group flex flex-col overflow-hidden rounded-2xl border border-ivory-300 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg ${
        mobileSnap ? "w-[84vw] max-w-sm shrink-0 snap-start" : ""
      }`}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-ivory-200">
        <img
          src={room.images[0] || "/images/room-ocean-suite.jpg"}
          alt={room.title}
          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
        />
        <span className="absolute left-4 top-4 rounded-full bg-ivory-50/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-charcoal-900 backdrop-blur-sm">
          {room.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-serif text-lg font-semibold text-charcoal-900 sm:text-xl">
            {room.title}
          </h3>
          <span className="shrink-0 text-sm font-semibold text-bronze-600">
            From {formatMoney(room.nightlyRate, currencySymbol)}
            <span className="text-xs font-normal text-charcoal-500">/night</span>
          </span>
        </div>

        {room.subtitle && (
          <p className="mt-1.5 text-sm text-charcoal-700 line-clamp-2">
            {room.subtitle}
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-3 border-y border-ivory-200 py-3 text-xs text-charcoal-700">
          <span className="inline-flex items-center gap-1">
            <Maximize2 className="h-3.5 w-3.5 text-bronze-500" />
            {room.squareFeet} sq ft
          </span>
          <span className="inline-flex items-center gap-1">
            <BedDouble className="h-3.5 w-3.5 text-bronze-500" />
            {room.bedType}
          </span>
          <span className="inline-flex items-center gap-1">
            <Users className="h-3.5 w-3.5 text-bronze-500" />
            Up to {room.maxOccupancy}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {room.amenities.slice(0, 3).map((am) => (
            <span
              key={am}
              className="rounded-md bg-ivory-100 px-2.5 py-1 text-[11px] text-charcoal-700"
            >
              {am}
            </span>
          ))}
        </div>

        <div className="mt-auto pt-5">
          <Link
            href={`/rooms/${room.slug}`}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-charcoal-900 transition hover:text-bronze-600"
          >
            Explore Suite <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:mb-8 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bronze-600">
            Curated Sanctuaries
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-charcoal-900 sm:text-4xl">
            Featured Rooms & Suites
          </h2>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <button
            onClick={prev}
            aria-label="Previous suite"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-ivory-300 bg-white text-charcoal-900 transition hover:border-bronze-500 hover:text-bronze-600"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={next}
            aria-label="Next suite"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-ivory-300 bg-white text-charcoal-900 transition hover:border-bronze-500 hover:text-bronze-600"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Mobile Swipe Carousel */}
      <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 md:hidden">
        {rooms.map((room) => renderCard(room, true))}
      </div>

      {/* Tablet / Desktop Carousel */}
      <div className="hidden gap-7 md:grid md:grid-cols-2 lg:grid-cols-3">
        {ordered.map((room) => renderCard(room, false))}
      </div>
    </div>
  );
}
