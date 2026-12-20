"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Compass } from "lucide-react";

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

  const isLightText = transparentOverHero && !scrolled && !open;

  const links = [
    { href: "/rooms", label: "Suites & Rooms" },
    { href: "/dining", label: "Dining" },
    { href: "/lookup", label: "Manage Booking" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <header
      className={`no-print fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        isLightText
          ? "bg-gradient-to-b from-charcoal-900/65 to-transparent text-ivory-50"
          : "border-b border-ivory-300/80 bg-ivory-50/95 text-charcoal-900 backdrop-blur-md"
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-3">
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
              isLightText
                ? "border-bronze-300/60 bg-charcoal-900/30 text-bronze-300"
                : "border-bronze-400/50 bg-ivory-100 text-bronze-600"
            }`}
          >
            <Compass className="h-4 w-4" />
          </div>
          <div>
            <span className="block font-serif text-lg font-semibold tracking-tight sm:text-xl">
              {hotelName}
            </span>
            <span
              className={`block text-[10px] uppercase tracking-[0.22em] ${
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
          className="rounded-lg p-2 md:hidden"
          aria-label="Toggle navigation menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-ivory-300 bg-ivory-50 px-6 py-5 text-charcoal-900 md:hidden">
          <div className="flex flex-col gap-4">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="text-base font-medium text-charcoal-800 hover:text-bronze-600"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/rooms"
              onClick={() => setOpen(false)}
              className="luxury-btn-primary mt-2 w-full text-center"
            >
              Check Availability
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
