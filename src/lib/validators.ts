import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const bookingCreateSchema = z.object({
  roomId: z.string().min(1, "Room selection is required."),
  checkIn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid check-in date."),
  checkOut: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid check-out date."),
  guestsCount: z.coerce.number().int().min(1).max(12),
  guestName: z.string().trim().min(2, "Full name is required.").max(120),
  guestEmail: z.string().trim().email("Valid email is required."),
  guestPhone: z
    .string()
    .trim()
    .min(7, "Valid phone number is required.")
    .max(30),
  specialRequests: z.string().trim().max(1000).optional().default(""),
  addOnIds: z.array(z.string()).optional().default([]),
  promoCode: z.string().trim().max(40).optional().default(""),
  paymentMethod: z.enum(["PAYSTACK", "PAY_AT_HOTEL"]),
});

export const adminWalkInBookingSchema = bookingCreateSchema.extend({
  source: z.enum(["ONLINE", "WALK_IN", "PHONE"]).default("WALK_IN"),
  status: z
    .enum(["PENDING", "CONFIRMED", "CHECKED_IN", "CHECKED_OUT", "CANCELLED"])
    .default("CONFIRMED"),
  paymentStatus: z.enum(["UNPAID", "PAID"]).default("UNPAID"),
  staffNotes: z.string().trim().max(1000).optional().default(""),
});

export const bookingUpdateSchema = z.object({
  status: z
    .enum(["PENDING", "CONFIRMED", "CHECKED_IN", "CHECKED_OUT", "CANCELLED"])
    .optional(),
  paymentStatus: z.enum(["UNPAID", "PAID", "REFUNDED", "FAILED"]).optional(),
  staffNotes: z.string().trim().max(2000).optional(),
});

export const roomSchema = z.object({
  title: z.string().trim().min(3, "Room title is required.").max(120),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens."),
  subtitle: z.string().trim().max(160).optional().default(""),
  description: z.string().trim().min(20, "Description must be at least 20 characters."),
  category: z.string().trim().min(2).max(60),
  tags: z.array(z.string().trim().min(1)).min(1, "Select at least one tag."),
  nightlyRateDollars: z.coerce.number().positive("Nightly rate must be positive."),
  squareFeet: z.coerce.number().int().min(100).max(10000),
  bedType: z.string().trim().min(2).max(80),
  maxOccupancy: z.coerce.number().int().min(1).max(12),
  amenities: z.array(z.string().trim().min(1)).min(1, "Provide at least one amenity."),
  houseRules: z.array(z.string().trim().min(1)).optional().default([]),
  images: z.array(z.string().trim().min(1)).min(1, "Provide at least one image URL."),
  featured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  isMaintenance: z.boolean().default(false),
});

export const blockedDateSchema = z.object({
  roomId: z.string().min(1),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  reason: z.string().trim().min(2).max(120).default("Maintenance"),
});

export const addOnSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().min(4).max(300),
  priceDollars: z.coerce.number().min(0),
  perNight: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export const promoCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3)
    .max(30)
    .transform((v) => v.toUpperCase()),
  description: z.string().trim().max(200).optional().default(""),
  discountType: z.enum(["PERCENTAGE", "FIXED"]),
  discountValue: z.coerce.number().positive(),
  expiresAt: z.string().optional().nullable(),
  maxUses: z.coerce.number().int().positive().optional().nullable(),
  isActive: z.boolean().default(true),
});

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(100),
  email: z.string().trim().email("Please enter a valid email."),
  phone: z.string().trim().max(30).optional().default(""),
  subject: z.string().trim().min(3, "Subject is required.").max(140),
  message: z.string().trim().min(10, "Message must be at least 10 characters.").max(3000),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
});

export const lookupSchema = z.object({
  referenceCode: z.string().trim().min(4, "Reference code is required."),
  email: z.string().trim().email("Valid email address is required."),
});

export const settingsSchema = z.object({
  hotelName: z.string().trim().min(2).max(120),
  location: z.string().trim().min(2).max(160),
  tagline: z.string().trim().min(2).max(200),
  taxRatePercent: z.coerce.number().min(0).max(50),
  serviceFeeDollars: z.coerce.number().min(0).max(1000),
  checkInTime: z.string().trim().min(2).max(20),
  checkOutTime: z.string().trim().min(2).max(20),
  contactEmail: z.string().trim().email(),
  contactPhone: z.string().trim().min(5).max(40),
  currencySymbol: z.string().trim().min(1).max(6),
  currencyCode: z.string().trim().min(3).max(5).toLowerCase(),
});
