import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Mail, Calendar, MapPin } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getHotelSettings } from "@/lib/settings";
import {
  isPaystackConfigured,
  verifyPaystackTransaction,
} from "@/lib/paystack";
import { formatMoney } from "@/lib/pricing";
import { formatDateDisplay } from "@/lib/availability";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PrintButton } from "@/components/PrintButton";

export const dynamic = "force-dynamic";

export default async function BookingConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{
    ref?: string;
    email?: string;
    reference?: string;
    trxref?: string;
    paystackSimulated?: string;
  }>;
}) {
  const params = await searchParams;
  if (!params.ref) {
    notFound();
  }

  let booking = null;
  try {
    booking = await prisma.booking.findUnique({
      where: { referenceCode: params.ref },
      include: { room: true, addOns: true, promoCode: true },
    });
  } catch (err) {
    console.error("BookingConfirmationPage DB error:", err);
  }

  if (!booking) {
    notFound();
  }

  const paystackRef = params.reference || params.trxref || booking.paystackReference;

  // Verify Paystack transaction on callback return
  if (paystackRef && booking.paymentStatus !== "PAID" && isPaystackConfigured()) {
    try {
      const tx = await verifyPaystackTransaction(paystackRef);
      if (tx && tx.status === "success") {
        booking = await prisma.booking.update({
          where: { id: booking.id },
          data: {
            status: "CONFIRMED",
            paymentStatus: "PAID",
            paystackReference: tx.reference,
            paystackTransactionId: String(tx.id),
            emailReceiptSentAt: new Date(),
          },
          include: { room: true, addOns: true, promoCode: true },
        });
      }
    } catch {
      // Webhook handles async confirmation fallback
    }
  }

  const settings = await getHotelSettings();

  return (
    <div className="min-h-screen bg-ivory-50 text-charcoal-900">
      <Navbar hotelName={settings.hotelName} />

      <main className="mx-auto max-w-4xl px-4 pb-20 pt-28 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-ivory-300 bg-white p-8 shadow-md sm:p-10">
          <div className="flex flex-col items-start justify-between gap-4 border-b border-ivory-200 pb-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-bronze-600">
                  Reservation Confirmed
                </p>
                <h1 className="font-serif text-3xl font-semibold text-charcoal-900">
                  We Await Your Arrival in Anomabo
                </h1>
              </div>
            </div>

            <div className="rounded-xl border border-bronze-300 bg-ivory-100 px-4 py-2.5 text-left sm:text-right">
              <p className="text-[11px] uppercase tracking-[0.18em] text-charcoal-500">
                Reference Code
              </p>
              <p className="font-mono text-lg font-bold text-charcoal-900">
                {booking.referenceCode}
              </p>
            </div>
          </div>

          <div className="mt-6 flex items-start gap-3 rounded-xl border border-ivory-300 bg-ivory-100/80 p-4 text-sm text-charcoal-800">
            <Mail className="mt-0.5 h-5 w-5 shrink-0 text-bronze-600" />
            <div>
              <p className="font-semibold text-charcoal-900">
                Email Receipt Dispatched to {booking.guestEmail}
              </p>
              <p className="mt-0.5 text-xs text-charcoal-600">
                Save your reference code{" "}
                <strong className="font-mono">{booking.referenceCode}</strong>{" "}
                to view or manage your reservation anytime at{" "}
                <Link href="/lookup" className="underline">
                  /lookup
                </Link>
                .
                {params.paystackSimulated === "1" &&
                  " (Processed in local Paystack test simulation mode.)"}
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <div className="space-y-3 rounded-2xl border border-ivory-200 p-5">
              <h2 className="font-serif text-lg font-semibold">Stay Details</h2>
              <p className="text-sm font-medium text-charcoal-900">
                {booking.room.title}
              </p>
              <div className="space-y-1.5 text-sm text-charcoal-700">
                <p className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-bronze-500" />
                  {formatDateDisplay(booking.checkIn)} —{" "}
                  {formatDateDisplay(booking.checkOut)} ({booking.nights}{" "}
                  {booking.nights === 1 ? "night" : "nights"})
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-bronze-500" />
                  {settings.location} • Check-in {settings.checkInTime}
                </p>
              </div>
              <p className="pt-2 text-xs text-charcoal-600">
                Guest: <strong>{booking.guestName}</strong> ({booking.guestsCount}{" "}
                {booking.guestsCount === 1 ? "guest" : "guests"}) •{" "}
                {booking.guestPhone}
              </p>
            </div>

            <div className="space-y-2 rounded-2xl border border-ivory-200 p-5 text-sm">
              <h2 className="font-serif text-lg font-semibold">
                Payment Summary
              </h2>
              <div className="flex justify-between text-charcoal-700">
                <span>Room Subtotal</span>
                <span>
                  {formatMoney(booking.roomSubtotal, settings.currencySymbol)}
                </span>
              </div>
              {booking.addOns.map((a) => (
                <div key={a.id} className="flex justify-between text-charcoal-700">
                  <span>
                    {a.name} {a.quantity > 1 ? `× ${a.quantity}` : ""}
                  </span>
                  <span>
                    {formatMoney(a.totalPrice, settings.currencySymbol)}
                  </span>
                </div>
              ))}
              {booking.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Promo Discount</span>
                  <span>
                    -{formatMoney(booking.discountAmount, settings.currencySymbol)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-charcoal-700">
                <span>Taxes & Service Fee</span>
                <span>
                  {formatMoney(
                    booking.taxAmount + booking.serviceFee,
                    settings.currencySymbol
                  )}
                </span>
              </div>
              <div className="flex justify-between border-t border-ivory-200 pt-2.5 text-base font-semibold text-charcoal-900">
                <span>Total</span>
                <span>
                  {formatMoney(booking.totalAmount, settings.currencySymbol)}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 text-xs">
                <span className="text-charcoal-500">
                  Method:{" "}
                  {booking.paymentMethod === "PAYSTACK"
                    ? "Paystack (Online)"
                    : "Pay at Hotel"}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-semibold ${
                    booking.paymentStatus === "PAID"
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {booking.paymentStatus}
                </span>
              </div>
            </div>
          </div>

          <div className="no-print mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-ivory-200 pt-6">
            <PrintButton />
            <div className="flex gap-3">
              <Link href="/lookup" className="luxury-btn-outline">
                Manage Booking
              </Link>
              <Link href="/" className="luxury-btn-primary">
                Return Home
              </Link>
            </div>
          </div>
        </div>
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
