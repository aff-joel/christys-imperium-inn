import type { DiscountType } from "@prisma/client";

export interface PricingInput {
  nightlyRateCents: number;
  nights: number;
  addOns: Array<{
    id: string;
    name: string;
    priceCents: number;
    perNight: boolean;
  }>;
  promo?: {
    discountType: DiscountType;
    discountValue: number; // percentage integer or cents
  } | null;
  taxRatePercent: number;
  serviceFeeFlatCents: number;
}

export interface PricingBreakdown {
  nights: number;
  roomSubtotal: number;
  addOnsTotal: number;
  discountAmount: number;
  taxAmount: number;
  serviceFee: number;
  totalAmount: number;
  addOnLineItems: Array<{
    addOnId: string;
    name: string;
    unitPrice: number;
    quantity: number;
    totalPrice: number;
  }>;
}

export function calculateBookingPricing(input: PricingInput): PricingBreakdown {
  const nights = Math.max(1, input.nights);
  const roomSubtotal = input.nightlyRateCents * nights;

  const addOnLineItems = input.addOns.map((addon) => {
    const quantity = addon.perNight ? nights : 1;
    const totalPrice = addon.priceCents * quantity;
    return {
      addOnId: addon.id,
      name: addon.name,
      unitPrice: addon.priceCents,
      quantity,
      totalPrice,
    };
  });

  const addOnsTotal = addOnLineItems.reduce((sum, item) => sum + item.totalPrice, 0);

  let discountAmount = 0;
  if (input.promo) {
    if (input.promo.discountType === "PERCENTAGE") {
      const pct = Math.min(100, Math.max(0, input.promo.discountValue));
      discountAmount = Math.round((roomSubtotal * pct) / 100);
    } else {
      discountAmount = Math.min(
        roomSubtotal + addOnsTotal,
        Math.max(0, input.promo.discountValue)
      );
    }
  }

  const taxableBase = Math.max(0, roomSubtotal + addOnsTotal - discountAmount);
  const taxAmount = Math.round((taxableBase * input.taxRatePercent) / 100);
  const serviceFee = Math.max(0, input.serviceFeeFlatCents);
  const totalAmount = Math.max(0, taxableBase + taxAmount + serviceFee);

  return {
    nights,
    roomSubtotal,
    addOnsTotal,
    discountAmount,
    taxAmount,
    serviceFee,
    totalAmount,
    addOnLineItems,
  };
}

export function formatMoney(cents: number, symbol = "$"): string {
  const value = cents / 100;
  return `${symbol}${value.toLocaleString("en-US", {
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function generateBookingReference(year = new Date().getFullYear()): string {
  const chars = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  let code = "";
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  const num = Math.floor(1000 + Math.random() * 9000);
  return `CII-${year}-${num}${code.slice(0, 1)}`;
}
