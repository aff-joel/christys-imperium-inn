"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MapPin, Phone, Mail, ArrowRight, Instagram, Globe } from "lucide-react";
import { useToast } from "@/components/ToastProvider";

interface FooterProps {
  hotelName?: string;
  contactEmail?: string;
  contactPhone?: string;
  location?: string;
}

export function Footer({
  hotelName = "Christy's Imperium Inn",
  contactEmail = "concierge@christysimperium.com",
  contactPhone = "+233 30 294 8810",
  location = "Anomabo, Central Region, Ghana",
}: FooterProps) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Subscription failed");
      showToast({
        type: "success",
        title: "Welcome to the Imperium Journal",
        message: "Seasonal coastal invitations will arrive in your inbox.",
      });
      setEmail("");
    } catch (err) {
      showToast({
        type: "error",
        title: "Unable to subscribe",
        message: err instanceof Error ? err.message : "Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <footer className="no-print border-t border-ivory-300 bg-charcoal-900 text-ivory-200">
      <div className="mx-auto max-w-7xl px-4 pb-24 pt-16 sm:px-6 md:pb-16 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-serif text-2xl font-semibold text-ivory-50">
              {hotelName}
            </p>
            <p className="mt-2 text-xs uppercase tracking-[0.2em] text-bronze-300">
              Anomabo • Atlantic Sanctuary
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ivory-300/80">
              A warm minimalist coastal sanctuary where historic Fante heritage
              meets contemporary architecture along the golden sands of Anomabo.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <a
                href="#top"
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-ivory-300/20 text-ivory-200 transition hover:border-bronze-400 hover:text-bronze-300"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="#top"
                aria-label="Website"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-ivory-300/20 text-ivory-200 transition hover:border-bronze-400 hover:text-bronze-300"
              >
                <Globe className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-2 lg:col-span-4">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-bronze-300">
                Explore
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link href="/rooms" className="hover:text-ivory-50">
                    Suites & Availability
                  </Link>
                </li>
                <li>
                  <Link href="/dining" className="hover:text-ivory-50">
                    Salt & Palm Dining
                  </Link>
                </li>
                <li>
                  <Link href="/lookup" className="hover:text-ivory-50">
                    Booking Lookup
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-ivory-50">
                    Concierge & Contact
                  </Link>
                </li>
                <li>
                  <Link href="/admin" className="text-ivory-300/60 hover:text-bronze-300">
                    Staff & Admin Portal
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-bronze-300">
                Sanctuary Desk
              </h4>
              <ul className="mt-4 space-y-3 text-sm text-ivory-300/85">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-bronze-400" />
                  <span>{location}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-bronze-400" />
                  <span>{contactPhone}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-bronze-400" />
                  <span className="break-all">{contactEmail}</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-4">
            <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-bronze-300">
              Private Notes & Seasonal Offers
            </h4>
            <p className="mt-3 text-sm text-ivory-300/80">
              Receive private invitations to Anomabo culinary residencies and
              off-season coastal retreats.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full rounded-lg border border-ivory-300/20 bg-charcoal-800 px-3.5 py-2.5 text-sm text-ivory-50 placeholder:text-ivory-300/50 focus:border-bronze-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                aria-label="Subscribe"
                className="inline-flex shrink-0 items-center justify-center rounded-lg bg-bronze-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-bronze-400 disabled:opacity-50"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-ivory-300/15 pt-8 text-xs text-ivory-300/60 sm:flex-row">
          <p>
            © {new Date().getFullYear()} KBTECHSOLUTIONS. All rights reserved.
          </p>
          <p>
            {hotelName} • Anomabo Coastline, Ghana
          </p>
        </div>
      </div>
    </footer>
  );
}
