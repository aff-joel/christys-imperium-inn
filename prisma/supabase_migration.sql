-- ============================================================================
-- Christy's Imperium Inn (Anomabo, Ghana) - PostgreSQL / Supabase SQL Migration
-- Mirrors prisma/schema.prisma for direct Supabase SQL Editor execution
-- Copyright (c) KBTECHSOLUTIONS
-- ============================================================================

DO $$ BEGIN
  CREATE TYPE "UserRole" AS ENUM ('ADMIN', 'STAFF');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "BookingStatus" AS ENUM ('PENDING', 'CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "PaymentMethod" AS ENUM ('PAYSTACK', 'PAY_AT_HOTEL');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "PaymentStatus" AS ENUM ('UNPAID', 'PAID', 'REFUNDED', 'FAILED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "DiscountType" AS ENUM ('PERCENTAGE', 'FIXED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "MessageStatus" AS ENUM ('UNREAD', 'READ', 'REPLIED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS "User" (
  "id" TEXT PRIMARY KEY,
  "email" TEXT NOT NULL UNIQUE,
  "name" TEXT NOT NULL,
  "passwordHash" TEXT NOT NULL,
  "role" "UserRole" NOT NULL DEFAULT 'ADMIN',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "Room" (
  "id" TEXT PRIMARY KEY,
  "slug" TEXT NOT NULL UNIQUE,
  "title" TEXT NOT NULL,
  "subtitle" TEXT,
  "description" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "tags" TEXT[] NOT NULL DEFAULT '{}',
  "nightlyRate" INTEGER NOT NULL,
  "squareFeet" INTEGER NOT NULL,
  "bedType" TEXT NOT NULL,
  "maxOccupancy" INTEGER NOT NULL,
  "amenities" TEXT[] NOT NULL DEFAULT '{}',
  "houseRules" TEXT[] NOT NULL DEFAULT '{}',
  "images" TEXT[] NOT NULL DEFAULT '{}',
  "featured" BOOLEAN NOT NULL DEFAULT FALSE,
  "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
  "isMaintenance" BOOLEAN NOT NULL DEFAULT FALSE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "Room_isActive_isMaintenance_idx" ON "Room"("isActive", "isMaintenance");

CREATE TABLE IF NOT EXISTS "BlockedDate" (
  "id" TEXT PRIMARY KEY,
  "roomId" TEXT NOT NULL REFERENCES "Room"("id") ON DELETE CASCADE,
  "startDate" TIMESTAMP(3) NOT NULL,
  "endDate" TIMESTAMP(3) NOT NULL,
  "reason" TEXT NOT NULL DEFAULT 'Maintenance',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "BlockedDate_roomId_startDate_endDate_idx" ON "BlockedDate"("roomId", "startDate", "endDate");

CREATE TABLE IF NOT EXISTS "AddOn" (
  "id" TEXT PRIMARY KEY,
  "name" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "price" INTEGER NOT NULL,
  "perNight" BOOLEAN NOT NULL DEFAULT FALSE,
  "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "PromoCode" (
  "id" TEXT PRIMARY KEY,
  "code" TEXT NOT NULL UNIQUE,
  "description" TEXT,
  "discountType" "DiscountType" NOT NULL,
  "discountValue" INTEGER NOT NULL,
  "expiresAt" TIMESTAMP(3),
  "maxUses" INTEGER,
  "usedCount" INTEGER NOT NULL DEFAULT 0,
  "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "Booking" (
  "id" TEXT PRIMARY KEY,
  "referenceCode" TEXT NOT NULL UNIQUE,
  "roomId" TEXT NOT NULL REFERENCES "Room"("id") ON DELETE RESTRICT,
  "guestName" TEXT NOT NULL,
  "guestEmail" TEXT NOT NULL,
  "guestPhone" TEXT NOT NULL,
  "guestsCount" INTEGER NOT NULL,
  "checkIn" TIMESTAMP(3) NOT NULL,
  "checkOut" TIMESTAMP(3) NOT NULL,
  "nights" INTEGER NOT NULL,
  "nightlyRateSnapshot" INTEGER NOT NULL,
  "roomSubtotal" INTEGER NOT NULL,
  "addOnsTotal" INTEGER NOT NULL DEFAULT 0,
  "discountAmount" INTEGER NOT NULL DEFAULT 0,
  "taxAmount" INTEGER NOT NULL DEFAULT 0,
  "serviceFee" INTEGER NOT NULL DEFAULT 0,
  "totalAmount" INTEGER NOT NULL,
  "specialRequests" TEXT,
  "staffNotes" TEXT,
  "status" "BookingStatus" NOT NULL DEFAULT 'PENDING',
  "paymentMethod" "PaymentMethod" NOT NULL DEFAULT 'PAY_AT_HOTEL',
  "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'UNPAID',
  "paystackReference" TEXT UNIQUE,
  "paystackAccessCode" TEXT,
  "paystackTransactionId" TEXT,
  "source" TEXT NOT NULL DEFAULT 'ONLINE',
  "promoCodeId" TEXT REFERENCES "PromoCode"("id") ON DELETE SET NULL,
  "emailReceiptSentAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "Booking_roomId_checkIn_checkOut_status_idx"
  ON "Booking"("roomId", "checkIn", "checkOut", "status");
CREATE INDEX IF NOT EXISTS "Booking_referenceCode_guestEmail_idx"
  ON "Booking"("referenceCode", "guestEmail");

CREATE TABLE IF NOT EXISTS "BookingAddOn" (
  "id" TEXT PRIMARY KEY,
  "bookingId" TEXT NOT NULL REFERENCES "Booking"("id") ON DELETE CASCADE,
  "addOnId" TEXT NOT NULL REFERENCES "AddOn"("id") ON DELETE RESTRICT,
  "name" TEXT NOT NULL,
  "unitPrice" INTEGER NOT NULL,
  "quantity" INTEGER NOT NULL DEFAULT 1,
  "totalPrice" INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS "ContactMessage" (
  "id" TEXT PRIMARY KEY,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "phone" TEXT,
  "subject" TEXT NOT NULL,
  "message" TEXT NOT NULL,
  "status" "MessageStatus" NOT NULL DEFAULT 'UNREAD',
  "staffNote" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "NewsletterSubscriber" (
  "id" TEXT PRIMARY KEY,
  "email" TEXT NOT NULL UNIQUE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "HotelSettings" (
  "id" TEXT PRIMARY KEY DEFAULT 'default',
  "hotelName" TEXT NOT NULL DEFAULT 'Christy''s Imperium Inn',
  "location" TEXT NOT NULL DEFAULT 'Anomabo, Central Region, Ghana',
  "tagline" TEXT NOT NULL DEFAULT 'Coastal Serenity, Timeless Heritage',
  "taxRatePercent" DOUBLE PRECISION NOT NULL DEFAULT 12.5,
  "serviceFeeFlat" INTEGER NOT NULL DEFAULT 2500,
  "checkInTime" TEXT NOT NULL DEFAULT '15:00',
  "checkOutTime" TEXT NOT NULL DEFAULT '11:00',
  "contactEmail" TEXT NOT NULL DEFAULT 'concierge@christysimperium.com',
  "contactPhone" TEXT NOT NULL DEFAULT '+233 30 294 8810',
  "currencySymbol" TEXT NOT NULL DEFAULT '$',
  "currencyCode" TEXT NOT NULL DEFAULT 'ghs',
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO storage.buckets (id, name, public)
VALUES ('room-images', 'room-images', true)
ON CONFLICT (id) DO NOTHING;
