"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  DollarSign,
  Percent,
  LogIn,
  LogOut,
  Clock,
  Loader2,
  ArrowRight,
  Mail,
} from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { formatMoney } from "@/lib/pricing";
import { formatDateDisplay } from "@/lib/availability";

interface DashboardData {
  kpis: {
    monthlyRevenueCents: number;
    occupancyRate: number;
    todaysCheckIns: number;
    todaysCheckOuts: number;
    pendingCount: number;
    unreadMessagesCount: number;
    activeRoomsCount: number;
  };
  chartData: Array<{ date: string; revenue: number; bookings: number }>;
  recentBookings: Array<{
    id: string;
    referenceCode: string;
    guestName: string;
    checkIn: string;
    checkOut: string;
    totalAmount: number;
    status: string;
    room: { title: string };
  }>;
  upcomingArrivals: Array<{
    id: string;
    referenceCode: string;
    guestName: string;
    guestPhone: string;
    checkIn: string;
    nights: number;
    status: string;
    room: { title: string };
  }>;
  settings: { currencySymbol: string };
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/admin/dashboard")
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <AdminShell title="Dashboard Overview" subtitle="Live Anomabo hospitality metrics">
        <div className="flex items-center justify-center py-24 text-charcoal-600">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-bronze-500" />
          Loading dashboard insights...
        </div>
      </AdminShell>
    );
  }

  const sym = data.settings?.currencySymbol || "$";
  const maxRev = Math.max(100, ...data.chartData.map((c) => c.revenue));

  const kpiCards = [
    {
      label: "Revenue (This Month)",
      value: formatMoney(data.kpis.monthlyRevenueCents, sym),
      icon: DollarSign,
      accent: "text-emerald-700 bg-emerald-100",
    },
    {
      label: "Occupancy Rate Today",
      value: `${data.kpis.occupancyRate}%`,
      sub: `${data.kpis.activeRoomsCount} active suites`,
      icon: Percent,
      accent: "text-bronze-700 bg-ivory-200",
    },
    {
      label: "Today's Check-Ins",
      value: String(data.kpis.todaysCheckIns),
      icon: LogIn,
      accent: "text-sky-700 bg-sky-100",
    },
    {
      label: "Today's Check-Outs",
      value: String(data.kpis.todaysCheckOuts),
      icon: LogOut,
      accent: "text-charcoal-700 bg-ivory-200",
    },
    {
      label: "Pending Requests",
      value: String(data.kpis.pendingCount),
      icon: Clock,
      accent: "text-amber-700 bg-amber-100",
    },
  ];

  return (
    <AdminShell
      title="Dashboard Overview"
      subtitle="Real-time performance across Christy's Imperium Inn"
      action={
        <div className="flex items-center gap-2">
          {data.kpis.unreadMessagesCount > 0 && (
            <Link
              href="/admin/messages"
              className="inline-flex items-center gap-1.5 rounded-lg border border-bronze-300 bg-ivory-100 px-3 py-2 text-xs font-semibold text-bronze-700 hover:bg-ivory-200"
            >
              <Mail className="h-3.5 w-3.5" />
              {data.kpis.unreadMessagesCount} Unread Messages
            </Link>
          )}
          <Link href="/admin/bookings" className="luxury-btn-primary py-2 text-xs">
            Manage Bookings
          </Link>
        </div>
      }
    >
      {/* KPI Grid */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        {kpiCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className={`rounded-2xl border border-ivory-300 bg-white p-4 shadow-xs sm:p-5 ${
                idx === 0 ? "col-span-2 lg:col-span-1" : ""
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-charcoal-500">
                  {card.label}
                </p>
                <span className={`shrink-0 rounded-lg p-2 ${card.accent}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-2 font-serif text-2xl font-semibold text-charcoal-900 sm:mt-3">
                {card.value}
              </p>
              {card.sub && (
                <p className="mt-1 text-[11px] text-charcoal-500">{card.sub}</p>
              )}
            </div>
          );
        })}
      </div>

      {/* 30-Day Revenue & Bookings Chart */}
      <div className="mt-6 rounded-2xl border border-ivory-300 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-xl font-semibold">
              Last 30 Days — Booking Revenue
            </h2>
            <p className="text-xs text-charcoal-500">
              Daily confirmed & active reservation totals ({sym})
            </p>
          </div>
          {hoveredIdx !== null && data.chartData[hoveredIdx] && (
            <div className="rounded-lg bg-ivory-100 px-3 py-1.5 text-xs font-medium text-charcoal-900">
              {data.chartData[hoveredIdx].date}:{" "}
              <strong className="text-bronze-700">
                {sym}
                {data.chartData[hoveredIdx].revenue.toLocaleString()}
              </strong>{" "}
              ({data.chartData[hoveredIdx].bookings} bookings)
            </div>
          )}
        </div>

        <div className="mt-6 flex h-44 items-end gap-1 border-b border-ivory-200 pb-2 sm:gap-1.5">
          {data.chartData.map((day, idx) => {
            const heightPct = Math.max(4, Math.round((day.revenue / maxRev) * 100));
            return (
              <button
                type="button"
                key={day.date}
                onMouseEnter={() => setHoveredIdx(idx)}
                onClick={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                aria-label={`${day.date}: ${sym}${day.revenue}`}
                className="group relative flex h-full flex-1 flex-col justify-end focus:outline-none"
              >
                <div
                  style={{ height: `${heightPct}%` }}
                  className={`w-full rounded-t transition ${
                    day.revenue > 0
                      ? "bg-bronze-500 group-hover:bg-charcoal-900"
                      : "bg-ivory-200"
                  }`}
                />
              </button>
            );
          })}
        </div>
        <div className="mt-2 flex justify-between text-[11px] text-charcoal-500">
          <span>{data.chartData[0]?.date}</span>
          <span>Today</span>
        </div>
      </div>

      {/* Upcoming Arrivals & Recent Bookings */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-ivory-200 pb-3">
            <h2 className="font-serif text-lg font-semibold">
              Upcoming Arrivals
            </h2>
            <Link
              href="/admin/bookings"
              className="inline-flex items-center gap-1 text-xs font-medium text-bronze-600 hover:underline"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-4 divide-y divide-ivory-200">
            {data.upcomingArrivals.length === 0 ? (
              <p className="py-6 text-center text-sm text-charcoal-500">
                No upcoming arrivals scheduled.
              </p>
            ) : (
              data.upcomingArrivals.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-charcoal-900">
                      {b.guestName}
                    </p>
                    <p className="text-xs text-charcoal-500">
                      {b.room.title} • {b.nights} nights • {b.guestPhone}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold text-bronze-700">
                      {formatDateDisplay(b.checkIn)}
                    </p>
                    <span className="text-[11px] text-charcoal-500">
                      {b.referenceCode}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-ivory-200 pb-3">
            <h2 className="font-serif text-lg font-semibold">
              Recent Bookings
            </h2>
            <Link
              href="/admin/bookings"
              className="inline-flex items-center gap-1 text-xs font-medium text-bronze-600 hover:underline"
            >
              Manage <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-4 divide-y divide-ivory-200">
            {data.recentBookings.map((b) => (
              <div
                key={b.id}
                className="flex items-center justify-between gap-3 py-3 text-sm"
              >
                <div>
                  <p className="font-semibold text-charcoal-900">
                    {b.guestName}{" "}
                    <span className="font-mono text-xs font-normal text-charcoal-500">
                      ({b.referenceCode})
                    </span>
                  </p>
                  <p className="text-xs text-charcoal-500">{b.room.title}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-charcoal-900">
                    {formatMoney(b.totalAmount, sym)}
                  </p>
                  <span className="rounded-full bg-ivory-200 px-2 py-0.5 text-[10px] font-semibold uppercase text-charcoal-700">
                    {b.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
