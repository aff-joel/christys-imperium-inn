import React from "react";
import Link from "next/link";
import { UtensilsCrossed, Wine, Clock, ArrowRight } from "lucide-react";
import { getHotelSettings } from "@/lib/settings";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const dynamic = "force-dynamic";

const MENU_HIGHLIGHTS = [
  {
    course: "Coastal Starters",
    items: [
      {
        name: "Anomabo Charcoal-Kissed Octopus",
        note: "Fermented lime emulsion, pickled shallots, toasted tiger nut crumble",
        price: "$22",
      },
      {
        name: "Roasted Plantain & Smoked Mackerel Tartare",
        note: "Shito glaze, garden micro-basil, crispy cassava wafers",
        price: "$18",
      },
    ],
  },
  {
    course: "Ocean & Hearth",
    items: [
      {
        name: "Line-Caught Red Snapper Whole Roast",
        note: "Scotch bonnet herb butter, charred yam mille-feuille, sea samphire",
        price: "$38",
      },
      {
        name: "Saffron Coconut Jollof Risotto & Grilled Prawns",
        note: "Wild Atlantic prawns, aged parmesan, sweet basil oil",
        price: "$42",
      },
    ],
  },
  {
    course: "Botanicals & Desserts",
    items: [
      {
        name: "Single-Origin Ghanaian Dark Chocolate Fondant",
        note: "Roasted cocoa nib gelato, salted palm caramel",
        price: "$16",
      },
      {
        name: "Sobolo & Ginger Fizz (Zero-Proof or Aged Rum)",
        note: "Sun-steeped hibiscus, fresh pineapple, star anise",
        price: "$14",
      },
    ],
  },
];

export default async function DiningPage() {
  const settings = await getHotelSettings();

  return (
    <div className="min-h-screen bg-ivory-50 text-charcoal-900">
      <Navbar hotelName={settings.hotelName} />

      <main className="mx-auto max-w-7xl px-4 pb-20 pt-28 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bronze-600">
              Culinary Sanctuary • Anomabo
            </p>
            <h1 className="mt-2 font-serif text-4xl font-semibold sm:text-5xl">
              Salt & Palm Terrace
            </h1>
            <p className="mt-4 leading-relaxed text-charcoal-700">
              Overlooking the breaking Atlantic surf, Salt & Palm celebrates the
              day’s catch from Anomabo fishermen alongside coastal botanicals,
              open-fire cooking, and refined West African hospitality.
            </p>
            <div className="mt-6 flex flex-wrap gap-4 text-sm text-charcoal-700">
              <span className="inline-flex items-center gap-2 rounded-full bg-ivory-200 px-4 py-1.5">
                <Clock className="h-4 w-4 text-bronze-600" />
                Breakfast 7:00–10:30 AM • Dinner 6:00–10:30 PM
              </span>
              <span className="inline-flex items-center gap-2 rounded-full bg-ivory-200 px-4 py-1.5">
                <Wine className="h-4 w-4 text-bronze-600" />
                Sunset Aperitif Hour 5:00 PM
              </span>
            </div>
            <div className="mt-8 flex gap-3">
              <Link href="/contact" className="luxury-btn-primary">
                Reserve a Table
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/rooms" className="luxury-btn-outline">
                Book Stay + Breakfast
              </Link>
            </div>
          </div>

          <div className="overflow-hidden rounded-3xl border border-ivory-300 shadow-lg lg:col-span-6">
            <img
              src="/images/dining-terrace.jpg"
              alt="Salt and Palm dining terrace at twilight"
              className="aspect-[16/11] w-full object-cover"
            />
          </div>
        </div>

        {/* Menu Highlights */}
        <section className="mt-20">
          <div className="flex items-center gap-2.5">
            <UtensilsCrossed className="h-5 w-5 text-bronze-600" />
            <h2 className="font-serif text-3xl font-semibold">
              Seasonal Tasting Highlights
            </h2>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {MENU_HIGHLIGHTS.map((section) => (
              <div
                key={section.course}
                className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-sm"
              >
                <h3 className="border-b border-ivory-200 pb-3 font-serif text-xl font-semibold text-bronze-700">
                  {section.course}
                </h3>
                <div className="mt-4 space-y-5">
                  {section.items.map((item) => (
                    <div key={item.name}>
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="text-sm font-semibold text-charcoal-900">
                          {item.name}
                        </p>
                        <span className="text-sm font-semibold text-bronze-600">
                          {item.price}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-charcoal-600">
                        {item.note}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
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
