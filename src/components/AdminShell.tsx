"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  CalendarCheck,
  BedDouble,
  Tags,
  MessageSquare,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Compass,
} from "lucide-react";
import { useToast } from "@/components/ToastProvider";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
  { href: "/admin/rooms", label: "Rooms & Dates", icon: BedDouble },
  { href: "/admin/offers", label: "Add-ons & Promos", icon: Tags },
  { href: "/admin/messages", label: "Guest Messages", icon: MessageSquare },
  { href: "/admin/settings", label: "Hotel Settings", icon: Settings },
];

export function AdminShell({
  children,
  title,
  subtitle,
  action,
}: {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { showToast } = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    showToast({ type: "info", title: "Signed out of Admin Portal" });
    router.push("/admin/login");
    router.refresh();
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-charcoal-900 p-5 text-ivory-100">
      <div>
        <div className="flex items-center gap-3 border-b border-ivory-200/10 pb-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-bronze-400/50 bg-charcoal-800 text-bronze-300">
            <Compass className="h-4 w-4" />
          </div>
          <div>
            <p className="font-serif text-base font-semibold text-ivory-50">
              Imperium Admin
            </p>
            <p className="text-[10px] uppercase tracking-[0.2em] text-bronze-300">
              Anomabo Portal
            </p>
          </div>
        </div>

        <nav className="mt-6 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-bronze-500 text-white shadow-sm"
                    : "text-ivory-200/80 hover:bg-charcoal-800 hover:text-ivory-50"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-ivory-200/10 pt-4">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-ivory-300 hover:bg-charcoal-800 hover:text-ivory-50"
        >
          <ExternalLink className="h-4 w-4 text-bronze-400" />
          View Public Site
        </Link>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-left text-xs font-medium text-rose-300 hover:bg-charcoal-800 hover:text-rose-200"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
        <p className="px-3.5 pt-2 text-[10px] text-ivory-300/45">
          © {new Date().getFullYear()} KBTECHSOLUTIONS
        </p>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-ivory-100/60 text-charcoal-900">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64">{sidebarContent}</div>
          <div
            onClick={() => setMobileOpen(false)}
            className="flex-1 bg-charcoal-900/50 backdrop-blur-xs"
          />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 flex items-center justify-between border-b border-ivory-300 bg-ivory-50/95 px-4 py-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="rounded-lg border border-ivory-300 p-2 lg:hidden"
              aria-label="Toggle admin menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <div>
              <h1 className="font-serif text-xl font-semibold sm:text-2xl">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs text-charcoal-600">{subtitle}</p>
              )}
            </div>
          </div>
          {action && <div>{action}</div>}
        </header>

        <main className="flex-1 p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
