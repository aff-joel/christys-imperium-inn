import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function addDays(base: Date, days: number): Date {
  const d = new Date(base);
  d.setUTCDate(d.getUTCDate() + days);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

async function main() {
  console.log("Seeding Christy's Imperium Inn (Anomabo)...");

  const adminEmail =
    process.env.SEED_ADMIN_EMAIL || "admin@christysimperium.com";
  const adminPassword =
    process.env.SEED_ADMIN_PASSWORD || "ImperiumAdmin2026!";

  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { passwordHash, name: "Christy Mensah", role: "ADMIN" },
    create: {
      email: adminEmail,
      name: "Christy Mensah",
      passwordHash,
      role: "ADMIN",
    },
  });

  await prisma.hotelSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      hotelName: "Christy's Imperium Inn",
      location: "Anomabo, Central Region, Ghana",
      tagline: "Coastal Serenity, Timeless Heritage",
      taxRatePercent: 12.5,
      serviceFeeFlat: 2500,
      checkInTime: "15:00",
      checkOutTime: "11:00",
      contactEmail: "concierge@christysimperium.com",
      contactPhone: "+233 30 294 8810",
      currencySymbol: "$",
      currencyCode: "ghs",
    },
  });

  const roomsData = [
    {
      slug: "sovereign-oceanfront-suite",
      title: "Sovereign Oceanfront Suite",
      subtitle: "Panoramic Atlantic terrace & hand-carved teak sanctuary",
      description:
        "Positioned along the sunlit southern ridge of Anomabo Bay, the Sovereign Oceanfront Suite pairs sweeping Atlantic vistas with tranquil West African coastal craftsmanship. Step onto a private travertine loggia for sunrise coffee, unwind in organic Belgian linen, and enjoy direct coastal breeze ventilation alongside whisper-quiet climate control.",
      category: "Ocean View",
      tags: ["Ocean View", "Suite"],
      nightlyRate: 34000, // $340
      squareFeet: 680,
      bedType: "1 King Bed",
      maxOccupancy: 2,
      amenities: [
        "Private Oceanfront Terrace",
        "Rainforest Stone Shower & Soaking Tub",
        "High-Speed Starlink Wi-Fi",
        "Artisanal Espresso & Ghanaian Tea Bar",
        "Custom Teak Writing Desk",
        "24-Hour Concierge & Room Service",
        "Complimentary Coastal Breakfast",
      ],
      houseRules: [
        "Check-in from 3:00 PM; Check-out by 11:00 AM",
        "Non-smoking sanctuary indoors; designated terrace areas available",
        "Quiet coastal hours observed after 10:30 PM",
      ],
      images: [
        "/images/room-ocean-suite.jpg",
        "/images/hero-resort.jpg",
        "/images/experience-spa.jpg",
      ],
      featured: true,
      isActive: true,
      isMaintenance: false,
    },
    {
      slug: "courtyard-terrace-king",
      title: "Courtyard Terrace King",
      subtitle: "Botanical limewash retreat beside the palm courtyard",
      description:
        "Sheltered beneath swaying coastal palms, the Courtyard Terrace King invites unhurried restoration. Hand-troweled ivory limewash walls, woven Ghanaian raffia accents, and brushed bronze sconces frame a serene veranda opening directly onto our tranquil reflection garden.",
      category: "Suite",
      tags: ["Suite", "Ocean View"],
      nightlyRate: 24500, // $245
      squareFeet: 460,
      bedType: "1 King Bed",
      maxOccupancy: 2,
      amenities: [
        "Private Palm Courtyard Patio",
        "Walk-in Travertine Rain Shower",
        "High-Speed Starlink Wi-Fi",
        "In-Room Safe & Steamer",
        "Curated Minibar with Local Botanicals",
        "Evening Turndown Service",
      ],
      houseRules: [
        "Check-in from 3:00 PM; Check-out by 11:00 AM",
        "No pets permitted",
        "Registered guests only after 9:00 PM",
      ],
      images: [
        "/images/room-courtyard-king.jpg",
        "/images/experience-spa.jpg",
        "/images/dining-terrace.jpg",
      ],
      featured: true,
      isActive: true,
      isMaintenance: false,
    },
    {
      slug: "coastal-atelier-loft",
      title: "Coastal Atelier Loft",
      subtitle: "Sun-drenched creative suite built for effortless remote work",
      description:
        "Designed for founders, creatives, and discerning travelers combining Atlantic leisure with focused productivity. Features an oversized walnut executive desk, dual-ISP fiber & Starlink redundancy, ergonomic leather seating, and a dedicated sunlit lounge nook.",
      category: "Work-Friendly",
      tags: ["Work-Friendly", "Suite"],
      nightlyRate: 27500, // $275
      squareFeet: 540,
      bedType: "1 Queen Bed + Daybed Lounge",
      maxOccupancy: 3,
      amenities: [
        "Executive Walnut Desk & Ergonomic Seating",
        "Dedicated Fiber + Starlink Redundant Wi-Fi",
        "USB-C Hub & Ambient Task Lighting",
        "Artisanal Pour-Over Coffee Station",
        "Acoustic Privacy Glass",
        "Private Juliet Balcony",
      ],
      houseRules: [
        "Check-in from 3:00 PM; Check-out by 11:00 AM",
        "Private coworking pavilion access included",
        "Non-smoking suite",
      ],
      images: [
        "/images/room-atelier-loft.jpg",
        "/images/room-courtyard-king.jpg",
        "/images/hero-resort.jpg",
      ],
      featured: true,
      isActive: true,
      isMaintenance: false,
    },
    {
      slug: "imperium-two-bedroom-residence",
      title: "The Imperium Two-Bedroom Residence",
      subtitle: "Expansive coastal villa with private plunge terrace",
      description:
        "Our flagship residence in Anomabo offers two serene en-suite bedrooms, a sunken limestone living salon, dining table for six, and an expansive terrace overlooking the ocean horizon with a private plunge pool—crafted for families or intimate coastal gatherings.",
      category: "Family",
      tags: ["Family", "Ocean View", "Suite"],
      nightlyRate: 52000, // $520
      squareFeet: 1180,
      bedType: "1 King Bed + 2 Twin/Queen Beds",
      maxOccupancy: 5,
      amenities: [
        "Private Plunge Pool & Sun Deck",
        "Two En-Suite Bathrooms with Double Vanities",
        "Sunken Living Salon & Dining Area",
        "Dedicated Butler & Private Chef Option",
        "High-Speed Starlink Wi-Fi",
        "Complimentary Airport Transfer (2+ Nights)",
      ],
      houseRules: [
        "Check-in from 3:00 PM; Check-out by 11:00 AM",
        "Children welcome; pool safety latch installed",
        "Private gatherings require prior concierge approval",
      ],
      images: [
        "/images/room-imperium-villa.jpg",
        "/images/room-ocean-suite.jpg",
        "/images/dining-terrace.jpg",
      ],
      featured: true,
      isActive: true,
      isMaintenance: false,
    },
  ];

  const rooms = [];
  for (const r of roomsData) {
    const room = await prisma.room.upsert({
      where: { slug: r.slug },
      update: r,
      create: r,
    });
    rooms.push(room);
  }

  // 3 Add-ons
  const addOnsSeed = [
    {
      name: "Kotoka Private Chauffeur Transfer",
      description:
        "Private air-conditioned SUV transfer from Accra (ACC) or Cape Coast directly to Christy's Imperium Inn with chilled palm refreshments.",
      price: 12000, // $120 flat
      perNight: false,
      isActive: true,
    },
    {
      name: "Anomabo Coastal Gourmet Breakfast",
      description:
        "Daily seaside breakfast for two featuring fresh tropical fruits, artisanal pastries, spiced shakshuka, and single-origin Ghanaian coffee.",
      price: 3200, // $32 per night
      perNight: true,
      isActive: true,
    },
    {
      name: "Late Sunset Checkout (3:00 PM)",
      description:
        "Extend your sanctuary stay until 3:00 PM on departure day with full access to the infinity pool and shower pavilion.",
      price: 5500, // $55 flat
      perNight: false,
      isActive: true,
    },
  ];

  const existingAddOns = await prisma.addOn.findMany();
  const addOns = [];
  for (const ao of addOnsSeed) {
    const match = existingAddOns.find((x) => x.name === ao.name);
    if (match) {
      addOns.push(match);
    } else {
      addOns.push(await prisma.addOn.create({ data: ao }));
    }
  }

  // Promo codes
  await prisma.promoCode.upsert({
    where: { code: "ANOMABO15" },
    update: {},
    create: {
      code: "ANOMABO15",
      description: "15% seasonal coastal escape discount on room rate",
      discountType: "PERCENTAGE",
      discountValue: 15,
      expiresAt: addDays(new Date(), 180),
      maxUses: 100,
      isActive: true,
    },
  });

  await prisma.promoCode.upsert({
    where: { code: "IMPERIUM50" },
    update: {},
    create: {
      code: "IMPERIUM50",
      description: "$50 courtesy credit on any boutique stay",
      discountType: "FIXED",
      discountValue: 5000,
      expiresAt: addDays(new Date(), 180),
      maxUses: 50,
      isActive: true,
    },
  });

  // 6 Sample Bookings (spanning past 30 days + today + upcoming)
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const sampleBookings = [
    {
      referenceCode: "CII-2026-8492A",
      roomId: rooms[0].id,
      guestName: "Nana Ama Boateng",
      guestEmail: "nana.boateng@example.com",
      guestPhone: "+233 24 812 3309",
      guestsCount: 2,
      checkIn: addDays(today, -14),
      checkOut: addDays(today, -11),
      nights: 3,
      nightlyRateSnapshot: rooms[0].nightlyRate,
      roomSubtotal: rooms[0].nightlyRate * 3,
      addOnsTotal: 9600,
      discountAmount: 0,
      taxAmount: 13950,
      serviceFee: 2500,
      totalAmount: rooms[0].nightlyRate * 3 + 9600 + 13950 + 2500,
      specialRequests: "High floor oceanfront terrace if available.",
      staffNotes: "VIP returning guest. Welcome hibiscus cooler placed.",
      status: "CHECKED_OUT" as const,
      paymentMethod: "PAYSTACK" as const,
      paymentStatus: "PAID" as const,
      source: "ONLINE",
      createdAt: addDays(today, -18),
    },
    {
      referenceCode: "CII-2026-7315K",
      roomId: rooms[3].id,
      guestName: "Marcus & Elena Vance",
      guestEmail: "mvance@example.com",
      guestPhone: "+44 7700 900412",
      guestsCount: 4,
      checkIn: addDays(today, -2),
      checkOut: addDays(today, 2),
      nights: 4,
      nightlyRateSnapshot: rooms[3].nightlyRate,
      roomSubtotal: rooms[3].nightlyRate * 4,
      addOnsTotal: 12000,
      discountAmount: 0,
      taxAmount: 27500,
      serviceFee: 2500,
      totalAmount: rooms[3].nightlyRate * 4 + 12000 + 27500 + 2500,
      specialRequests: "Arranged chauffeur pickup from Kotoka Airport.",
      staffNotes: "Checked in smoothly. Plunge pool heated.",
      status: "CHECKED_IN" as const,
      paymentMethod: "PAYSTACK" as const,
      paymentStatus: "PAID" as const,
      source: "ONLINE",
      createdAt: addDays(today, -9),
    },
    {
      referenceCode: "CII-2026-6104M",
      roomId: rooms[1].id,
      guestName: "Dr. Kwesi Appiah",
      guestEmail: "k.appiah@example.com",
      guestPhone: "+233 50 449 1182",
      guestsCount: 2,
      checkIn: addDays(today, 0),
      checkOut: addDays(today, 3),
      nights: 3,
      nightlyRateSnapshot: rooms[1].nightlyRate,
      roomSubtotal: rooms[1].nightlyRate * 3,
      addOnsTotal: 0,
      discountAmount: 0,
      taxAmount: 9188,
      serviceFee: 2500,
      totalAmount: rooms[1].nightlyRate * 3 + 9188 + 2500,
      specialRequests: "Arriving around 4:30 PM from Accra.",
      staffNotes: "Today's priority arrival.",
      status: "CONFIRMED" as const,
      paymentMethod: "PAY_AT_HOTEL" as const,
      paymentStatus: "UNPAID" as const,
      source: "ONLINE",
      createdAt: addDays(today, -5),
    },
    {
      referenceCode: "CII-2026-5081R",
      roomId: rooms[2].id,
      guestName: "Sophia Lindqvist",
      guestEmail: "sophia.lindqvist@example.com",
      guestPhone: "+46 70 123 4567",
      guestsCount: 1,
      checkIn: addDays(today, -4),
      checkOut: addDays(today, 0),
      nights: 4,
      nightlyRateSnapshot: rooms[2].nightlyRate,
      roomSubtotal: rooms[2].nightlyRate * 4,
      addOnsTotal: 5500,
      discountAmount: 0,
      taxAmount: 14438,
      serviceFee: 2500,
      totalAmount: rooms[2].nightlyRate * 4 + 5500 + 14438 + 2500,
      specialRequests: "Late checkout requested for afternoon call.",
      staffNotes: "Departing today at 3:00 PM.",
      status: "CHECKED_IN" as const,
      paymentMethod: "PAYSTACK" as const,
      paymentStatus: "PAID" as const,
      source: "ONLINE",
      createdAt: addDays(today, -11),
    },
    {
      referenceCode: "CII-2026-4419T",
      roomId: rooms[0].id,
      guestName: "Abena & David Osei",
      guestEmail: "abena.osei@example.com",
      guestPhone: "+1 415 890 2231",
      guestsCount: 2,
      checkIn: addDays(today, 5),
      checkOut: addDays(today, 9),
      nights: 4,
      nightlyRateSnapshot: rooms[0].nightlyRate,
      roomSubtotal: rooms[0].nightlyRate * 4,
      addOnsTotal: 12800,
      discountAmount: 20400,
      taxAmount: 16050,
      serviceFee: 2500,
      totalAmount: rooms[0].nightlyRate * 4 + 12800 - 20400 + 16050 + 2500,
      specialRequests: "Anniversary trip — champagne setup requested.",
      staffNotes: "Prepare complimentary Anomabo sunset setup.",
      status: "CONFIRMED" as const,
      paymentMethod: "PAYSTACK" as const,
      paymentStatus: "PAID" as const,
      source: "ONLINE",
      createdAt: addDays(today, -3),
    },
    {
      referenceCode: "CII-2026-3920W",
      roomId: rooms[1].id,
      guestName: "Jean-Luc Moreau",
      guestEmail: "jl.moreau@example.com",
      guestPhone: "+33 6 12 34 56 78",
      guestsCount: 2,
      checkIn: addDays(today, 12),
      checkOut: addDays(today, 15),
      nights: 3,
      nightlyRateSnapshot: rooms[1].nightlyRate,
      roomSubtotal: rooms[1].nightlyRate * 3,
      addOnsTotal: 0,
      discountAmount: 0,
      taxAmount: 9188,
      serviceFee: 2500,
      totalAmount: rooms[1].nightlyRate * 3 + 9188 + 2500,
      specialRequests: "Vegetarian tasting menu inquiry for Friday dinner.",
      staffNotes: "Awaiting confirmation call.",
      status: "PENDING" as const,
      paymentMethod: "PAY_AT_HOTEL" as const,
      paymentStatus: "UNPAID" as const,
      source: "PHONE",
      createdAt: addDays(today, -1),
    },
  ];

  for (const b of sampleBookings) {
    await prisma.booking.upsert({
      where: { referenceCode: b.referenceCode },
      update: {},
      create: b,
    });
  }

  // Sample Contact Messages
  const msgCount = await prisma.contactMessage.count();
  if (msgCount === 0) {
    await prisma.contactMessage.createMany({
      data: [
        {
          name: "Efua Sutherland-Addy",
          email: "efua@example.com",
          phone: "+233 20 882 1900",
          subject: "Private Sunset Dinner for 10 Guests",
          message:
            "Hello Concierge, we are planning a family coastal retreat in Anomabo next month and would love to reserve the ocean terrace for a private tasting menu.",
          status: "UNREAD",
        },
        {
          name: "Daniel K. Mensah",
          email: "dmensah@example.com",
          subject: "Airport Pickup Timing",
          message:
            "Our flight lands at Kotoka International at 10:15 PM. Can your chauffeur accommodate late-evening arrival to Anomabo?",
          status: "READ",
          staffNote: "Confirmed night chauffeur availability via WhatsApp.",
        },
      ],
    });
  }

  console.log("Seed complete.");
  console.log(`Admin login -> Email: ${adminEmail} | Password: ${adminPassword}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
