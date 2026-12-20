import React from "react";
import Link from "next/link";
import {
  Waves,
  UtensilsCrossed,
  Sparkles,
  Wifi,
  MapPin,
  Star,
  Compass,
  ArrowRight,
  Clock,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getHotelSettings } from "@/lib/settings";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BookingSearchBar } from "@/components/BookingSearchBar";
import { FeaturedCarousel } from "@/components/FeaturedCarousel";

export const dynamic = "force-dynamic";

const EXPERIENCES = [
  {
    icon: Waves,
    title: "Oceanfront Infinity Pool",
    description:
      "Saltwater limestone pool heated by the Atlantic sun, lined with bronze cabanas and fresh hibiscus coolers.",
  },
  {
    icon: UtensilsCrossed,
    title: "Salt & Palm Dining",
    description:
      "Line-caught Anomabo red snapper, wood-fired coastal plantain, and modern West African tasting menus.",
  },
  {
    icon: Sparkles,
    title: "Shea & Sea Botanical Spa",
    description:
      "Open-air treatment pavilions using unrefined Ghanaian shea, coastal sea salt, and warm basalt stones.",
  },
  {
    icon: Wifi,
    title: "Starlink Atelier Lounge",
    description:
      "Dual-redundant fiber and Starlink connectivity paired with walnut worktables and single-origin espresso.",
  },
];

const NEIGHBORHOOD_SPOTS = [
  {
    title: "Fort William & Anomabo Heritage Walk",
    distance: "4 min walk",
    description:
      "Explore 18th-century coastal stonework and vibrant Fante fishing boats launching along the golden shoreline.",
  },
  {
    title: "Anomabo Private Crescent Beach",
    distance: "Direct access",
    description:
      "Uncrowded palm-fringed coves perfect for sunrise walks, tidal swims, and twilight bonfires.",
  },
  {
    title: "Kakum National Park Canopy Walk",
    distance: "35 min drive",
    description:
      "Walk 40 meters above pristine rainforest canopy with private hotel chauffeur and naturalist guide.",
  },
];

const GUEST_REVIEWS = [
  {
    name: "Nana Ama Boateng",
    origin: "London & Accra",
    stay: "Sovereign Oceanfront Suite",
    quote:
      "Every detail at Christy's Imperium Inn feels deeply intentional—from the quiet plaster arches to waking up to Atlantic waves in Anomabo.",
  },
  {
    name: "Marcus & Elena Vance",
    origin: "Zurich",
    stay: "The Imperium Two-Bedroom Residence",
    quote:
      "Hands down the finest coastal sanctuary in West Africa. The staff anticipated every need without ever feeling intrusive.",
  },
  {
    name: "Sophia Lindqvist",
    origin: "Stockholm",
    stay: "Coastal Atelier Loft",
    quote:
      "I worked remotely for four days with flawless Wi-Fi, ocean breezes, and unforgettable grilled snapper on the evening terrace.",
  },
];

export default async function HomePage() {
  let rooms: Awaited<ReturnType<typeof prisma.room.findMany>> = [];
  let settings = {
    hotelName: "Christy's Imperium Inn",
    location: "Anomabo, Central Region, Ghana",
    tagline: "Coastal Serenity, Timeless Heritage",
    contactEmail: "concierge@christysimperium.com",
    contactPhone: "+233 30 294 8810",
    currencySymbol: "$",
  };

  try {
    const [fetchedRooms, fetchedSettings] = await Promise.all([
      prisma.room.findMany({
        where: { isActive: true, isMaintenance: false },
        orderBy: [{ featured: "desc" }, { nightlyRate: "asc" }],
      }),
      getHotelSettings(),
    ]);
    rooms = fetchedRooms;
    settings = fetchedSettings;
  } catch {
    // Graceful render if database is not yet initialized
  }

  return (
    <div id="top" className="min-h-screen bg-ivory-50 text-charcoal-900">
      <Navbar transparentOverHero hotelName={settings.hotelName} />

      {/* Full-Screen Hero */}
      <section className="relative flex min-h-[92vh] items-end pb-14 pt-28 sm:items-center sm:pb-20">
        <div className="absolute inset-0">
          <img
            src="/images/hero-resort.jpg"
            alt="Christy's Imperium Inn oceanfront courtyard in Anomabo"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/80 via-charcoal-900/35 to-charcoal-900/45" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-bronze-300/40 bg-charcoal-900/40 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-bronze-300 backdrop-blur-sm">
              <MapPin className="h-3.5 w-3.5" />
              Anomabo, Central Coast • Ghana
            </p>
            <h1 className="mt-5 font-serif text-4xl font-semibold leading-[1.1] tracking-tight text-ivory-50 sm:text-6xl lg:text-7xl">
              {settings.tagline}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ivory-200/90 sm:text-lg">
              An intimate collection of oceanfront suites and coastal villas in
              historic Anomabo—crafted in warm limewash, carved teak, and brushed
              bronze.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/rooms"
                className="luxury-btn-bronze text-xs uppercase tracking-[0.16em]"
              >
                Explore Suites
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dining"
                className="inline-flex items-center gap-2 rounded-lg border border-ivory-100/40 bg-charcoal-900/30 px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-ivory-50 backdrop-blur-sm transition hover:bg-ivory-50 hover:text-charcoal-900"
              >
                Salt & Palm Dining
              </Link>
            </div>
          </div>

          {/* Sticky / Overlapping Search Bar */}
          <div className="mt-10 lg:mt-14">
            <BookingSearchBar />
          </div>
        </div>
      </section>

      {/* Featured Rooms & Suites Carousel */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        {rooms.length > 0 ? (
          <FeaturedCarousel
            rooms={rooms}
            currencySymbol={settings.currencySymbol}
          />
        ) : (
          <div className="rounded-2xl border border-ivory-300 bg-white p-10 text-center">
            <h2 className="font-serif text-2xl font-semibold">
              Suites & Sanctuaries
            </h2>
            <p className="mt-2 text-sm text-charcoal-700">
              Connect your database and run{" "}
              <code className="rounded bg-ivory-200 px-1.5 py-0.5 text-xs">
                npm run db:seed
              </code>{" "}
              to load the 4 luxury sample suites.
            </p>
            <Link href="/rooms" className="luxury-btn-primary mt-5">
              Go to Rooms Explorer
            </Link>
          </div>
        )}
      </section>

      {/* Experiences & Amenities */}
      <section className="border-y border-ivory-300 bg-ivory-100/80 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bronze-600">
                Life at the Inn
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-charcoal-900 sm:text-4xl">
                Unhurried Coastal Experiences
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-charcoal-700 sm:text-base">
                Whether arriving for a quiet creative residency or a milestone
                coastal celebration, every space balances serene Atlantic views
                with thoughtful modern comforts.
              </p>
              <div className="mt-8 overflow-hidden rounded-2xl border border-ivory-300 shadow-md">
                <img
                  src="/images/experience-spa.jpg"
                  alt="Spa and infinity pool pavilion at Christy's Imperium Inn"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
              {EXPERIENCES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-ivory-300 bg-ivory-50 p-6 shadow-sm"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-ivory-200 text-bronze-600">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-serif text-xl font-semibold text-charcoal-900">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-charcoal-700">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Local Neighborhood Guide Teaser */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="order-2 lg:order-1 lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bronze-600">
              Anomabo Neighborhood Guide
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-charcoal-900 sm:text-4xl">
              Where History Meets the Atlantic Tide
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-charcoal-700 sm:text-base">
              Two hours west of Accra along Ghana’s storied Central Coast,
              Anomabo offers timeless coastal fishing culture, historic forts,
              and lush rainforest day trips curated by our private concierge.
            </p>

            <div className="mt-8 space-y-4">
              {NEIGHBORHOOD_SPOTS.map((spot) => (
                <div
                  key={spot.title}
                  className="flex items-start justify-between gap-4 rounded-xl border border-ivory-300 bg-white p-5"
                >
                  <div className="flex items-start gap-3.5">
                    <Compass className="mt-1 h-5 w-5 shrink-0 text-bronze-500" />
                    <div>
                      <h3 className="font-serif text-lg font-semibold text-charcoal-900">
                        {spot.title}
                      </h3>
                      <p className="mt-1 text-sm text-charcoal-700">
                        {spot.description}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-ivory-100 px-3 py-1 text-xs font-medium text-bronze-700">
                    <Clock className="h-3 w-3" />
                    {spot.distance}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-5">
            <div className="relative overflow-hidden rounded-2xl border border-ivory-300 shadow-lg">
              <img
                src="/images/dining-terrace.jpg"
                alt="Evening oceanfront dining terrace in Anomabo"
                className="aspect-[4/5] w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal-900/85 to-transparent p-6 text-ivory-50">
                <p className="text-xs uppercase tracking-[0.2em] text-bronze-300">
                  Concierge Curation
                </p>
                <p className="mt-1 font-serif text-xl">
                  Private sunset dining & coastal heritage tours
                </p>
                <Link
                  href="/contact"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-bronze-300 hover:text-ivory-50"
                >
                  Plan With Concierge <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Verified Guest Reviews */}
      <section className="border-t border-ivory-300 bg-ivory-100/70 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bronze-600">
              Verified Impressions
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-charcoal-900 sm:text-4xl">
              Words From Our Guests
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {GUEST_REVIEWS.map((review) => (
              <div
                key={review.name}
                className="flex flex-col justify-between rounded-2xl border border-ivory-300 bg-white p-7 shadow-sm"
              >
                <div>
                  <div className="flex gap-1 text-bronze-500">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="mt-4 font-serif text-lg leading-relaxed text-charcoal-900">
                    “{review.quote}”
                  </p>
                </div>
                <div className="mt-6 border-t border-ivory-200 pt-4">
                  <p className="text-sm font-semibold text-charcoal-900">
                    {review.name}
                  </p>
                  <p className="text-xs text-charcoal-500">
                    {review.origin} • {review.stay}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer
        hotelName={settings.hotelName}
        contactEmail={settings.contactEmail}
        contactPhone={settings.contactPhone}
        location={settings.location}
      />
    </div>
  );
}
