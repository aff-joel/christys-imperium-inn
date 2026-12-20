"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CreditCard,
  Building2,
  Tag,
  Check,
  Sparkles,
  Loader2,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import { calculateBookingPricing, formatMoney } from "@/lib/pricing";
import { useToast } from "@/components/ToastProvider";
import type { DiscountType } from "@prisma/client";

interface RoomOption {
  id: string;
  slug: string;
  title: string;
  nightlyRate: number;
  maxOccupancy: number;
  images: string[];
  category: string;
}

interface AddOnOption {
  id: string;
  name: string;
  description: string;
  price: number;
  perNight: boolean;
}

interface ValidatedPromo {
  id: string;
  code: string;
  description: string | null;
  discountType: DiscountType;
  discountValue: number;
}

export function CheckoutClient({
  rooms,
  addOns,
  initialRoomId,
  initialCheckIn,
  initialCheckOut,
  initialGuests,
  taxRatePercent,
  serviceFeeFlat,
  currencySymbol,
  paystackConfigured,
  cancelled,
}: {
  rooms: RoomOption[];
  addOns: AddOnOption[];
  initialRoomId: string;
  initialCheckIn: string;
  initialCheckOut: string;
  initialGuests: number;
  taxRatePercent: number;
  serviceFeeFlat: number;
  currencySymbol: string;
  paystackConfigured: boolean;
  cancelled?: boolean;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const today = new Date().toISOString().slice(0, 10);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [roomId, setRoomId] = useState(initialRoomId || rooms[0]?.id || "");
  const [checkIn, setCheckIn] = useState(initialCheckIn);
  const [checkOut, setCheckOut] = useState(initialCheckOut);
  const [guestsCount, setGuestsCount] = useState(initialGuests);

  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");

  const [selectedAddOnIds, setSelectedAddOnIds] = useState<string[]>([]);
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<ValidatedPromo | null>(null);
  const [promoLoading, setPromoLoading] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState<"PAYSTACK" | "PAY_AT_HOTEL">(
    "PAYSTACK"
  );
  const [submitting, setSubmitting] = useState(false);
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);

  const selectedRoom = rooms.find((r) => r.id === roomId) || rooms[0];
  const nights = Math.max(
    1,
    Math.round(
      (new Date(checkOut).getTime() - new Date(checkIn).getTime()) /
        (1000 * 60 * 60 * 24)
    )
  );

  const chosenAddOns = addOns
    .filter((a) => selectedAddOnIds.includes(a.id))
    .map((a) => ({
      id: a.id,
      name: a.name,
      priceCents: a.price,
      perNight: a.perNight,
    }));

  const pricing = calculateBookingPricing({
    nightlyRateCents: selectedRoom?.nightlyRate || 0,
    nights,
    addOns: chosenAddOns,
    promo: appliedPromo
      ? {
          discountType: appliedPromo.discountType,
          discountValue: appliedPromo.discountValue,
        }
      : null,
    taxRatePercent,
    serviceFeeFlatCents: serviceFeeFlat,
  });

  function toggleAddOn(id: string) {
    setSelectedAddOnIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleApplyPromo() {
    if (!promoInput.trim()) return;
    setPromoLoading(true);
    try {
      const res = await fetch("/api/promo/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: promoInput }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid code");
      setAppliedPromo(data.promo);
      showToast({
        type: "success",
        title: `Promo ${data.promo.code} applied`,
        message: data.promo.description || "Discount reflected in your total.",
      });
    } catch (err) {
      setAppliedPromo(null);
      showToast({
        type: "error",
        title: "Promo code not applied",
        message: err instanceof Error ? err.message : "Invalid promo code",
      });
    } finally {
      setPromoLoading(false);
    }
  }

  function validateStep1(): boolean {
    if (!selectedRoom) {
      showToast({ type: "error", title: "Please select a suite." });
      return false;
    }
    if (guestsCount > selectedRoom.maxOccupancy) {
      showToast({
        type: "error",
        title: "Occupancy exceeded",
        message: `${selectedRoom.title} accommodates up to ${selectedRoom.maxOccupancy} guests.`,
      });
      return false;
    }
    if (!guestName.trim() || guestName.trim().length < 2) {
      showToast({ type: "error", title: "Please enter your full name." });
      return false;
    }
    if (!guestEmail.includes("@")) {
      showToast({ type: "error", title: "Please enter a valid email address." });
      return false;
    }
    if (guestPhone.trim().length < 7) {
      showToast({ type: "error", title: "Please enter a valid phone number." });
      return false;
    }
    return true;
  }

  async function handleCompleteBooking(e: React.FormEvent) {
    e.preventDefault();
    if (!validateStep1()) {
      setStep(1);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId: selectedRoom.id,
          checkIn,
          checkOut,
          guestsCount,
          guestName,
          guestEmail,
          guestPhone,
          specialRequests,
          addOnIds: selectedAddOnIds,
          promoCode: appliedPromo?.code || "",
          paymentMethod,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to complete booking.");
      }

      showToast({
        type: "success",
        title: "Reservation Created",
        message: `Reference: ${data.booking.referenceCode}`,
      });

      if (data.checkoutUrl && data.checkoutUrl.startsWith("http") && !data.checkoutUrl.includes(window.location.host)) {
        window.location.href = data.checkoutUrl;
      } else {
        const target = new URL(data.checkoutUrl);
        router.push(`${target.pathname}${target.search}`);
      }
    } catch (err) {
      showToast({
        type: "error",
        title: "Reservation failed",
        message: err instanceof Error ? err.message : "Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  if (!selectedRoom) {
    return (
      <div className="rounded-2xl border border-ivory-300 bg-white p-8 text-center">
        <p className="text-charcoal-700">No rooms available to book right now.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {cancelled && (
        <div className="flex items-center gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          <AlertCircle className="h-5 w-5 shrink-0 text-amber-700" />
          <span>
            Paystack checkout was cancelled before payment. Your details remain
            ready below—you may retry or select Pay at Hotel.
          </span>
        </div>
      )}

      {/* Mobile Collapsible Order Summary */}
      <div className="rounded-2xl border border-ivory-300 bg-white p-4 shadow-xs lg:hidden">
        <button
          type="button"
          onClick={() => setMobileSummaryOpen((v) => !v)}
          className="flex w-full items-center justify-between text-left"
        >
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-bronze-600">
              {selectedRoom.title} • {nights} {nights === 1 ? "night" : "nights"}
            </p>
            <p className="font-serif text-lg font-semibold text-charcoal-900">
              Total Due: {formatMoney(pricing.totalAmount, currencySymbol)}
            </p>
          </div>
          <span className="rounded-full border border-ivory-300 px-3 py-1 text-xs font-medium text-charcoal-700">
            {mobileSummaryOpen ? "Hide" : "Breakdown"}
          </span>
        </button>

        {mobileSummaryOpen && (
          <div className="mt-4 space-y-2 border-t border-ivory-200 pt-3 text-xs text-charcoal-700">
            <div className="flex justify-between">
              <span>
                Room ({nights}n)
              </span>
              <span>{formatMoney(pricing.roomSubtotal, currencySymbol)}</span>
            </div>
            {pricing.addOnLineItems.map((item) => (
              <div key={item.addOnId} className="flex justify-between">
                <span>{item.name}</span>
                <span>{formatMoney(item.totalPrice, currencySymbol)}</span>
              </div>
            ))}
            {pricing.discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount ({appliedPromo?.code})</span>
                <span>-{formatMoney(pricing.discountAmount, currencySymbol)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Taxes & Service Fee</span>
              <span>
                {formatMoney(
                  pricing.taxAmount + pricing.serviceFee,
                  currencySymbol
                )}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Multi-step Indicator */}
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        {[
          { num: 1, label: "1. Guest Details" },
          { num: 2, label: "2. Add-ons & Offers" },
          { num: 3, label: "3. Payment" },
        ].map((item) => {
          const active = step === item.num;
          const completed = step > item.num;
          return (
            <button
              key={item.num}
              type="button"
              onClick={() => {
                if (item.num === 1 || validateStep1()) {
                  setStep(item.num as 1 | 2 | 3);
                }
              }}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition ${
                active
                  ? "bg-charcoal-900 text-ivory-50"
                  : completed
                  ? "bg-bronze-500/15 text-bronze-700"
                  : "border border-ivory-300 bg-white text-charcoal-500"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleCompleteBooking} className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {step === 1 && (
            <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="font-serif text-2xl font-semibold">
                Guest & Stay Details
              </h2>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                    Selected Sanctuary
                  </label>
                  <select
                    value={roomId}
                    onChange={(e) => setRoomId(e.target.value)}
                    className="luxury-input"
                  >
                    {rooms.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.title} ({formatMoney(r.nightlyRate, currencySymbol)}/night • max {r.maxOccupancy} guests)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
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

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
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

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                    Guests
                  </label>
                  <select
                    value={guestsCount}
                    onChange={(e) => setGuestsCount(Number(e.target.value))}
                    className="luxury-input"
                  >
                    {Array.from(
                      { length: selectedRoom.maxOccupancy },
                      (_, i) => i + 1
                    ).map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? "Guest" : "Guests"}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Kwame Boateng"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    className="luxury-input"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="kwame@domain.com"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    className="luxury-input"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                    Phone / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+233 24 000 0000"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    className="luxury-input"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                    Special Requests (Optional)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Dietary preferences, arrival time, airport transfer notes, or celebration setup..."
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    className="luxury-input"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    if (validateStep1()) setStep(2);
                  }}
                  className="luxury-btn-primary text-xs uppercase tracking-[0.16em]"
                >
                  Continue to Add-ons
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-bronze-500" />
                <h2 className="font-serif text-2xl font-semibold">
                  Enhance Your Anomabo Stay
                </h2>
              </div>
              <p className="mt-1 text-sm text-charcoal-700">
                Select curated coastal experiences or apply an invitation promo code.
              </p>

              <div className="mt-6 space-y-3">
                {addOns.map((addon) => {
                  const checked = selectedAddOnIds.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() => toggleAddOn(addon.id)}
                      className={`flex w-full items-start justify-between gap-4 rounded-xl border p-4 text-left transition ${
                        checked
                          ? "border-bronze-500 bg-ivory-100/80"
                          : "border-ivory-300 bg-white hover:border-bronze-300"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                            checked
                              ? "border-bronze-500 bg-bronze-500 text-white"
                              : "border-charcoal-500/40"
                          }`}
                        >
                          {checked && <Check className="h-3.5 w-3.5" />}
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-charcoal-900">
                            {addon.name}
                          </p>
                          <p className="mt-1 text-xs text-charcoal-700">
                            {addon.description}
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-sm font-semibold text-bronze-700">
                          {formatMoney(addon.price, currencySymbol)}
                        </p>
                        <p className="text-[11px] text-charcoal-500">
                          {addon.perNight ? "per night" : "per stay"}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Promo Code */}
              <div className="mt-6 border-t border-ivory-200 pt-6">
                <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                  <Tag className="h-3.5 w-3.5 text-bronze-500" />
                  Promo Code (Try ANOMABO15)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter promo code"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                    className="luxury-input uppercase"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    disabled={promoLoading}
                    className="luxury-btn-outline shrink-0"
                  >
                    {promoLoading ? "Checking..." : "Apply"}
                  </button>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="luxury-btn-outline"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="luxury-btn-primary text-xs uppercase tracking-[0.16em]"
                >
                  Continue to Payment
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="font-serif text-2xl font-semibold">
                Payment Preference
              </h2>
              <p className="mt-1 text-sm text-charcoal-700">
                Choose instant checkout via Paystack (Card, Mobile Money, Bank)
                or reserve now and pay upon arrival in Anomabo.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("PAYSTACK")}
                  className={`flex flex-col items-start rounded-xl border p-5 text-left transition ${
                    paymentMethod === "PAYSTACK"
                      ? "border-bronze-500 bg-ivory-100/90 ring-2 ring-bronze-300/40"
                      : "border-ivory-300 bg-white hover:border-bronze-300"
                  }`}
                >
                  <CreditCard className="h-6 w-6 text-bronze-600" />
                  <p className="mt-3 text-sm font-semibold text-charcoal-900">
                    Pay Online with Paystack
                  </p>
                  <p className="mt-1 text-xs text-charcoal-600">
                    {paystackConfigured
                      ? "Secure Paystack Checkout (Card, MTN/Telecel MoMo & Bank) with instant receipt."
                      : "Test-mode Paystack simulation (add PAYSTACK_SECRET_KEY for live Paystack redirect)."}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("PAY_AT_HOTEL")}
                  className={`flex flex-col items-start rounded-xl border p-5 text-left transition ${
                    paymentMethod === "PAY_AT_HOTEL"
                      ? "border-bronze-500 bg-ivory-100/90 ring-2 ring-bronze-300/40"
                      : "border-ivory-300 bg-white hover:border-bronze-300"
                  }`}
                >
                  <Building2 className="h-6 w-6 text-bronze-600" />
                  <p className="mt-3 text-sm font-semibold text-charcoal-900">
                    Pay at Hotel (On Arrival)
                  </p>
                  <p className="mt-1 text-xs text-charcoal-600">
                    Lock in your dates immediately and settle at our Anomabo
                    reception desk upon check-in.
                  </p>
                </button>
              </div>

              <div className="mt-6 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="luxury-btn-outline"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="luxury-btn-bronze text-xs uppercase tracking-[0.16em]"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Confirming...
                    </>
                  ) : paymentMethod === "PAYSTACK" ? (
                    "Proceed to Paystack Checkout"
                  ) : (
                    "Confirm Reservation"
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Live Pricing Summary Sidebar */}
        <aside className="lg:col-span-5">
          <div className="sticky top-28 rounded-2xl border border-ivory-300 bg-white p-6 shadow-md">
            <div className="flex gap-4 border-b border-ivory-200 pb-5">
              <img
                src={selectedRoom.images[0] || "/images/room-ocean-suite.jpg"}
                alt={selectedRoom.title}
                className="h-20 w-24 rounded-xl object-cover"
              />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-bronze-600">
                  {selectedRoom.category}
                </p>
                <h3 className="font-serif text-lg font-semibold text-charcoal-900">
                  {selectedRoom.title}
                </h3>
                <p className="mt-1 text-xs text-charcoal-600">
                  {checkIn} → {checkOut} • {nights}{" "}
                  {nights === 1 ? "night" : "nights"} • {guestsCount}{" "}
                  {guestsCount === 1 ? "guest" : "guests"}
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-2.5 text-sm">
              <div className="flex justify-between text-charcoal-700">
                <span>
                  {formatMoney(selectedRoom.nightlyRate, currencySymbol)} ×{" "}
                  {nights} {nights === 1 ? "night" : "nights"}
                </span>
                <span>{formatMoney(pricing.roomSubtotal, currencySymbol)}</span>
              </div>

              {pricing.addOnLineItems.map((item) => (
                <div
                  key={item.addOnId}
                  className="flex justify-between text-charcoal-700"
                >
                  <span>
                    {item.name} {item.quantity > 1 ? `× ${item.quantity}` : ""}
                  </span>
                  <span>{formatMoney(item.totalPrice, currencySymbol)}</span>
                </div>
              ))}

              {pricing.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Promo ({appliedPromo?.code})</span>
                  <span>
                    -{formatMoney(pricing.discountAmount, currencySymbol)}
                  </span>
                </div>
              )}

              <div className="flex justify-between text-charcoal-700">
                <span>Hospitality Taxes ({taxRatePercent}%)</span>
                <span>{formatMoney(pricing.taxAmount, currencySymbol)}</span>
              </div>

              <div className="flex justify-between text-charcoal-700">
                <span>Resort Service Fee</span>
                <span>{formatMoney(pricing.serviceFee, currencySymbol)}</span>
              </div>

              <div className="flex justify-between border-t border-ivory-200 pt-3 text-lg font-semibold text-charcoal-900">
                <span>Total Due</span>
                <span className="text-bronze-700">
                  {formatMoney(pricing.totalAmount, currencySymbol)}
                </span>
              </div>
            </div>

            <div className="mt-5 rounded-xl bg-ivory-100 p-3.5 text-xs text-charcoal-700">
              <p className="flex items-center gap-1.5 font-semibold text-charcoal-900">
                <ShieldCheck className="h-4 w-4 text-bronze-600" />
                Protected Direct Booking
              </p>
              <p className="mt-1">
                Real-time inventory lock ensures your suite cannot be
                double-booked during checkout.
              </p>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}
