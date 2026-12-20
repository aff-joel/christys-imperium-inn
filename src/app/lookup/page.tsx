"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Search, Loader2, Calendar, Users, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { formatMoney } from "@/lib/pricing";
import { formatDateDisplay } from "@/lib/availability";
import { useToast } from "@/components/ToastProvider";

interface LookupBooking {
  id: string;
  referenceCode: string;
  guestName: string;
  guestEmail: string;
  guestsCount: number;
  checkIn: string;
  checkOut: string;
  nights: number;
  totalAmount: number;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  specialRequests: string | null;
  room: {
    title: string;
    slug: string;
    images: string[];
    bedType: string;
    category: string;
  };
  addOns: Array<{ id: string; name: string; totalPrice: number }>;
}

export default function LookupPage() {
  const { showToast } = useToast();
  const [referenceCode, setReferenceCode] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState<LookupBooking | null>(null);

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setBooking(null);
    try {
      const res = await fetch("/api/bookings/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ referenceCode, email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Reservation not found.");
      setBooking(data.booking);
    } catch (err) {
      showToast({
        type: "error",
        title: "Lookup failed",
        message: err instanceof Error ? err.message : "No matching booking.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-ivory-50 text-charcoal-900">
      <Navbar />

      <main className="mx-auto max-w-3xl px-4 pb-20 pt-28 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bronze-600">
            Guest Self-Service
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold">
            Check Your Reservation
          </h1>
          <p className="mt-3 text-sm text-charcoal-700">
            Enter your booking reference code (e.g.{" "}
            <code className="rounded bg-ivory-200 px-1.5 py-0.5 font-mono text-xs">
              CII-2026-8492A
            </code>
            ) and email address to view live stay status.
          </p>
        </div>

        <form
          onSubmit={handleLookup}
          className="mt-8 rounded-2xl border border-ivory-300 bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                Reference Code
              </label>
              <input
                type="text"
                required
                placeholder="CII-2026-8492A"
                value={referenceCode}
                onChange={(e) => setReferenceCode(e.target.value.toUpperCase())}
                className="luxury-input font-mono uppercase"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                Email Address
              </label>
              <input
                type="email"
                required
                placeholder="guest@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="luxury-input"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="luxury-btn-primary mt-5 w-full"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Searching...
              </>
            ) : (
              <>
                <Search className="h-4 w-4" />
                Find Reservation
              </>
            )}
          </button>
        </form>

        {booking && (
          <div className="mt-8 rounded-2xl border border-ivory-300 bg-white p-6 shadow-md sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-ivory-200 pb-5">
              <div>
                <p className="font-mono text-xs font-semibold text-bronze-700">
                  {booking.referenceCode}
                </p>
                <h2 className="mt-1 font-serif text-2xl font-semibold">
                  {booking.room.title}
                </h2>
                <p className="text-sm text-charcoal-600">
                  Reserved for {booking.guestName}
                </p>
              </div>
              <div className="flex flex-col items-end gap-1.5">
                <span className="rounded-full bg-charcoal-900 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-ivory-50">
                  {booking.status.replace("_", " ")}
                </span>
                <span className="text-xs text-charcoal-500">
                  Payment: {booking.paymentStatus} (
                  {booking.paymentMethod === "PAYSTACK"
                    ? "Paystack"
                    : "Pay at Hotel"}
                  )
                </span>
              </div>
            </div>

            <div className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
              <p className="flex items-center gap-2 text-charcoal-700">
                <Calendar className="h-4 w-4 text-bronze-500" />
                {formatDateDisplay(booking.checkIn)} →{" "}
                {formatDateDisplay(booking.checkOut)} ({booking.nights} nights)
              </p>
              <p className="flex items-center gap-2 text-charcoal-700">
                <Users className="h-4 w-4 text-bronze-500" />
                {booking.guestsCount}{" "}
                {booking.guestsCount === 1 ? "Guest" : "Guests"} •{" "}
                {booking.room.bedType}
              </p>
            </div>

            {booking.addOns.length > 0 && (
              <div className="mt-4 border-t border-ivory-200 pt-4 text-xs text-charcoal-700">
                <p className="font-semibold uppercase tracking-wider text-charcoal-500">
                  Included Add-ons
                </p>
                <ul className="mt-2 space-y-1">
                  {booking.addOns.map((a) => (
                    <li key={a.id} className="flex justify-between">
                      <span>{a.name}</span>
                      <span>{formatMoney(a.totalPrice)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-5 flex items-center justify-between border-t border-ivory-200 pt-4">
              <div>
                <p className="text-xs text-charcoal-500">Total Amount</p>
                <p className="font-serif text-2xl font-semibold text-bronze-700">
                  {formatMoney(booking.totalAmount)}
                </p>
              </div>
              <Link
                href={`/book/confirmation?ref=${encodeURIComponent(
                  booking.referenceCode
                )}`}
                className="luxury-btn-outline text-xs uppercase tracking-wider"
              >
                View Full Receipt <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
