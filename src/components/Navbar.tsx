"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  Compass,
  Home,
  BedDouble,
  UtensilsCrossed,
  SearchCheck,
  CalendarPlus,
} from "lucide-react";

interface NavbarProps {
  transparentOverHero?: boolean;
  hotelName?: string;
}

export function Navbar({
  transparentOverHero = false,
  hotelName = "Christy's Imperium Inn",
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const isLightText = transparentOverHero && !scrolled && !open;

  const links = [
    { href: "/rooms", label: "Suites & Rooms" },
    { href: "/dining", label: "Dining" },
    { href: "/lookup", label: "Manage Booking" },
    { href: "/contact", label: "Contact" },
  ];

  const mobileTabs = [
    { href: "/", label: "Home", icon: Home, exact: true },
    { href: "/rooms", label: "Suites", icon: BedDouble },
    { href: "/dining", label: "Dining", icon: UtensilsCrossed },
    { href: "/lookup", label: "Lookup", icon: SearchCheck },
    { href: "/book", label: "Book", icon: CalendarPlus },
  ];

  return (
    <>
      <header
        className={`no-print fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
          isLightText
            ? "bg-gradient-to-b from-charcoal-900/70 to-transparent text-ivory-50"
            : "border-b border-ivory-300/80 bg-ivory-50/95 text-charcoal-900 backdrop-blur-md"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:h-20 sm:px-6 lg:px-8">
          <Link href="/" className="group flex min-w-0 items-center gap-2.5 sm:gap-3">
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition sm:h-9 sm:w-9 ${
                isLightText
                  ? "border-bronze-300/60 bg-charcoal-900/30 text-bronze-300"
                  : "border-bronze-400/50 bg-ivory-100 text-bronze-600"
              }`}
            >
              <Compass className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <span className="block truncate font-serif text-base font-semibold tracking-tight sm:text-xl">
                {hotelName}
              </span>
              <span
                className={`block truncate text-[9px] uppercase tracking-[0.2em] sm:text-[10px] sm:tracking-[0.22em] ${
                  isLightText ? "text-ivory-200" : "text-bronze-600"
                }`}
              >
                Anomabo • Coastline
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            {links.map((link) => {
              const active = pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm tracking-wide transition ${
                    active
                      ? "font-semibold text-bronze-500"
                      : isLightText
                      ? "text-ivory-100 hover:text-bronze-300"
                      : "text-charcoal-700 hover:text-bronze-600"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/rooms"
              className={`rounded-lg px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition ${
                isLightText
                  ? "bg-bronze-400 text-charcoal-900 hover:bg-bronze-300"
                  : "bg-charcoal-900 text-ivory-50 hover:bg-bronze-600"
              }`}
            >
              Reserve Stay
            </Link>
          </nav>

          <button
            onClick={() => setOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-lg md:hidden"
            aria-label="Toggle navigation menu"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {open && (
          <div className="border-t border-ivory-300 bg-ivory-50 px-5 py-5 text-charcoal-900 shadow-xl md:hidden">
            <div className="flex flex-col gap-3">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={`rounded-xl px-3 py-2.5 text-base font-medium transition ${
                    pathname.startsWith(link.href)
                      ? "bg-ivory-200 text-bronze-700"
                      : "text-charcoal-800 hover:bg-ivory-100"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-charcoal-500 hover:bg-ivory-100"
              >
                Staff & Admin Portal
              </Link>
              <Link
                href="/rooms"
                onClick={() => setOpen(false)}
                className="luxury-btn-primary mt-1 w-full text-center"
              >
                Check Availability
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Bottom App Navigation Bar */}
      <nav
        aria-label="Mobile quick navigation"
        className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-ivory-300 bg-ivory-50/95 px-2 pb-[max(env(safe-area-inset-bottom),6px)] pt-1.5 backdrop-blur-md md:hidden"
      >
        <div className="grid grid-cols-5 gap-1">
          {mobileTabs.map((tab) => {
            const Icon = tab.icon;
            const active = tab.exact
              ? pathname === tab.href
              : pathname.startsWith(tab.href);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex flex-col items-center justify-center rounded-xl py-1.5 text-[10px] font-medium transition ${
                  active
                    ? "bg-ivory-200/80 text-bronze-700 font-semibold"
                    : "text-charcoal-600 hover:text-charcoal-900"
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? "text-bronze-600" : ""}`} />
                <span className="mt-0.5">{tab.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
