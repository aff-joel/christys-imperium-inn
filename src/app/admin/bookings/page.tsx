"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  Search,
  Plus,
  Download,
  Printer,
  X,
  Loader2,
  Eye,
} from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { formatMoney } from "@/lib/pricing";
import { formatDateDisplay, formatDateISO } from "@/lib/availability";
import { useToast } from "@/components/ToastProvider";

interface BookingRecord {
  id: string;
  referenceCode: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  guestsCount: number;
  checkIn: string;
  checkOut: string;
  nights: number;
  totalAmount: number;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  source: string;
  specialRequests: string | null;
  staffNotes: string | null;
  room: { id: string; title: string };
  addOns: Array<{ id: string; name: string; totalPrice: number }>;
}

interface RoomSummary {
  id: string;
  title: string;
  nightlyRate: number;
  maxOccupancy: number;
}

const STATUSES = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "CHECKED_IN",
  "CHECKED_OUT",
  "CANCELLED",
];

export default function AdminBookingsPage() {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [rooms, setRooms] = useState<RoomSummary[]>([]);
  const [currencySymbol, setCurrencySymbol] = useState("$");
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const [selected, setSelected] = useState<BookingRecord | null>(null);
  const [editStatus, setEditStatus] = useState("");
  const [editPaymentStatus, setEditPaymentStatus] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const [walkInOpen, setWalkInOpen] = useState(false);
  const [walkInSaving, setWalkInSaving] = useState(false);
  const [walkIn, setWalkIn] = useState({
    roomId: "",
    guestName: "",
    guestEmail: "",
    guestPhone: "",
    guestsCount: 2,
    checkIn: new Date().toISOString().slice(0, 10),
    checkOut: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10),
    source: "WALK_IN" as "WALK_IN" | "PHONE",
    status: "CONFIRMED" as "CONFIRMED" | "CHECKED_IN" | "PENDING",
    paymentMethod: "PAY_AT_HOTEL" as "PAY_AT_HOTEL" | "PAYSTACK",
    paymentStatus: "UNPAID" as "UNPAID" | "PAID",
    staffNotes: "",
  });

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (search.trim()) params.set("q", search.trim());

      const [bRes, rRes] = await Promise.all([
        fetch(`/api/admin/bookings?${params.toString()}`),
        fetch("/api/admin/rooms"),
      ]);
      const bData = await bRes.json();
      const rData = await rRes.json();
      setBookings(bData.bookings || []);
      setCurrencySymbol(bData.settings?.currencySymbol || "$");
      const roomList = rData.rooms || [];
      setRooms(roomList);
      if (roomList.length && !walkIn.roomId) {
        setWalkIn((prev) => ({ ...prev, roomId: roomList[0].id }));
      }
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, walkIn.roomId]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  function openDetail(b: BookingRecord) {
    setSelected(b);
    setEditStatus(b.status);
    setEditPaymentStatus(b.paymentStatus);
    setEditNotes(b.staffNotes || "");
  }

  async function handleSaveUpdate() {
    if (!selected) return;
    setSavingEdit(true);
    try {
      const res = await fetch(`/api/admin/bookings/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: editStatus,
          paymentStatus: editPaymentStatus,
          staffNotes: editNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");
      showToast({ type: "success", title: "Reservation Updated" });
      setSelected(null);
      loadBookings();
    } catch (err) {
      showToast({
        type: "error",
        title: "Update failed",
        message: err instanceof Error ? err.message : "Error",
      });
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleCreateWalkIn(e: React.FormEvent) {
    e.preventDefault();
    setWalkInSaving(true);
    try {
      const res = await fetch("/api/admin/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(walkIn),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create booking");
      showToast({
        type: "success",
        title: "Manual Reservation Created",
        message: `Ref: ${data.booking.referenceCode}`,
      });
      setWalkInOpen(false);
      loadBookings();
    } catch (err) {
      showToast({
        type: "error",
        title: "Booking rejected",
        message: err instanceof Error ? err.message : "Error",
      });
    } finally {
      setWalkInSaving(false);
    }
  }

  function exportCsv() {
    const headers = [
      "Reference",
      "Guest",
      "Email",
      "Phone",
      "Room",
      "CheckIn",
      "CheckOut",
      "Status",
      "PaymentStatus",
      "Total",
    ];
    const rows = bookings.map((b) => [
      b.referenceCode,
      `"${b.guestName}"`,
      b.guestEmail,
      b.guestPhone,
      `"${b.room.title}"`,
      formatDateISO(b.checkIn),
      formatDateISO(b.checkOut),
      b.status,
      b.paymentStatus,
      (b.totalAmount / 100).toFixed(2),
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `christys-imperium-bookings-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AdminShell
      title="Bookings Management"
      subtitle="Search reservations, update statuses, or add walk-in / phone stays"
      action={
        <div className="flex flex-wrap gap-2">
          <button onClick={() => window.print()} className="luxury-btn-outline py-2 text-xs">
            <Printer className="h-3.5 w-3.5" />
            Print
          </button>
          <button onClick={exportCsv} className="luxury-btn-outline py-2 text-xs">
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            onClick={() => setWalkInOpen(true)}
            className="luxury-btn-primary py-2 text-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            Walk-in / Phone Booking
          </button>
        </div>
      }
    >
      {/* Filters */}
      <div className="no-print mb-6 flex flex-col gap-4 rounded-2xl border border-ivory-300 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
          {STATUSES.map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                statusFilter === st
                  ? "bg-charcoal-900 text-ivory-50"
                  : "bg-ivory-100 text-charcoal-700 hover:bg-ivory-200"
              }`}
            >
              {st.replace("_", " ")}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-3.5 h-4 w-4 text-charcoal-500" />
          <input
            type="text"
            placeholder="Search ref, guest, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="luxury-input pl-9"
          />
        </div>
      </div>

      {/* Bookings List (Mobile Cards + Desktop Table) */}
      <div className="overflow-hidden rounded-2xl border border-ivory-300 bg-white shadow-xs">
        {loading ? (
          <div className="flex items-center justify-center py-16 text-charcoal-600">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-bronze-500" />
            Loading reservations...
          </div>
        ) : bookings.length === 0 ? (
          <p className="py-12 text-center text-sm text-charcoal-600">
            No bookings match your current filter.
          </p>
        ) : (
          <>
            {/* Mobile Card View */}
            <div className="divide-y divide-ivory-200 md:hidden">
              {bookings.map((b) => (
                <div key={b.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs font-semibold text-bronze-700">
                        {b.referenceCode} • {b.source}
                      </p>
                      <p className="font-semibold text-charcoal-900">
                        {b.guestName}
                      </p>
                      <p className="text-xs text-charcoal-500">{b.room.title}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-charcoal-900">
                        {formatMoney(b.totalAmount, currencySymbol)}
                      </p>
                      <span
                        className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          b.paymentStatus === "PAID"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {b.paymentStatus}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs text-charcoal-600">
                    <span>
                      {formatDateDisplay(b.checkIn)} →{" "}
                      {formatDateDisplay(b.checkOut)} ({b.nights}n)
                    </span>
                    <span className="rounded-full bg-ivory-200 px-2.5 py-0.5 text-[10px] font-semibold text-charcoal-800">
                      {b.status}
                    </span>
                  </div>
                  <button
                    onClick={() => openDetail(b)}
                    className="luxury-btn-outline w-full py-2 text-xs"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Manage Reservation
                  </button>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-ivory-200 bg-ivory-100/70 text-xs uppercase tracking-wider text-charcoal-600">
                  <tr>
                    <th className="px-4 py-3.5">Ref</th>
                    <th className="px-4 py-3.5">Guest</th>
                    <th className="px-4 py-3.5">Suite</th>
                    <th className="px-4 py-3.5">Dates</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Payment</th>
                    <th className="px-4 py-3.5 text-right">Total</th>
                    <th className="no-print px-4 py-3.5 text-right">Manage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ivory-200">
                  {bookings.map((b) => (
                    <tr key={b.id} className="hover:bg-ivory-50/70">
                      <td className="px-4 py-3.5 font-mono text-xs font-semibold text-bronze-700">
                        {b.referenceCode}
                        <span className="block text-[10px] font-sans font-normal text-charcoal-500">
                          {b.source}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-charcoal-900">{b.guestName}</p>
                        <p className="text-xs text-charcoal-500">{b.guestEmail}</p>
                      </td>
                      <td className="px-4 py-3.5 text-charcoal-700">{b.room.title}</td>
                      <td className="px-4 py-3.5 text-xs text-charcoal-700">
                        {formatDateDisplay(b.checkIn)}
                        <br />→ {formatDateDisplay(b.checkOut)} ({b.nights}n)
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="rounded-full bg-ivory-200 px-2.5 py-1 text-[11px] font-semibold text-charcoal-800">
                          {b.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        <span
                          className={`rounded-full px-2 py-0.5 font-semibold ${
                            b.paymentStatus === "PAID"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {b.paymentStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right font-semibold">
                        {formatMoney(b.totalAmount, currencySymbol)}
                      </td>
                      <td className="no-print px-4 py-3.5 text-right">
                        <button
                          onClick={() => openDetail(b)}
                          className="inline-flex items-center gap-1 rounded-lg border border-ivory-300 px-2.5 py-1.5 text-xs font-medium hover:border-bronze-500 hover:text-bronze-700"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Detail / Edit Modal */}
      {selected && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-charcoal-900/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-ivory-300 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-ivory-200 pb-4">
              <div>
                <p className="font-mono text-xs font-semibold text-bronze-700">
                  {selected.referenceCode}
                </p>
                <h2 className="font-serif text-2xl font-semibold">
                  {selected.guestName}
                </h2>
                <p className="text-xs text-charcoal-500">
                  {selected.guestEmail} • {selected.guestPhone}
                </p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg p-1 text-charcoal-500 hover:bg-ivory-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-sm">
              <div className="rounded-xl bg-ivory-100 p-3.5 text-xs text-charcoal-800">
                <p>
                  <strong>Suite:</strong> {selected.room.title} (
                  {selected.guestsCount} guests)
                </p>
                <p className="mt-1">
                  <strong>Dates:</strong> {formatDateDisplay(selected.checkIn)} —{" "}
                  {formatDateDisplay(selected.checkOut)} ({selected.nights} nights)
                </p>
                <p className="mt-1">
                  <strong>Guest Request:</strong>{" "}
                  {selected.specialRequests || "None"}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                    Booking Status
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="luxury-input"
                  >
                    {STATUSES.filter((s) => s !== "ALL").map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                    Payment Status
                  </label>
                  <select
                    value={editPaymentStatus}
                    onChange={(e) => setEditPaymentStatus(e.target.value)}
                    className="luxury-input"
                  >
                    {["UNPAID", "PAID", "REFUNDED", "FAILED"].map((ps) => (
                      <option key={ps} value={ps}>
                        {ps}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                  Internal Staff Notes
                </label>
                <textarea
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Room prep, airport transfer driver, VIP amenities..."
                  className="luxury-input"
                />
              </div>

              <div className="flex justify-end gap-3 border-t border-ivory-200 pt-4">
                <button
                  onClick={() => setSelected(null)}
                  className="luxury-btn-outline"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveUpdate}
                  disabled={savingEdit}
                  className="luxury-btn-primary"
                >
                  {savingEdit ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Walk-in / Phone Booking Modal */}
      {walkInOpen && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-charcoal-900/50 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleCreateWalkIn}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-ivory-300 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-ivory-200 pb-4">
              <h2 className="font-serif text-2xl font-semibold">
                New Walk-In / Phone Booking
              </h2>
              <button
                type="button"
                onClick={() => setWalkInOpen(false)}
                className="rounded-lg p-1 text-charcoal-500 hover:bg-ivory-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
                  Suite
                </label>
                <select
                  value={walkIn.roomId}
                  onChange={(e) =>
                    setWalkIn({ ...walkIn, roomId: e.target.value })
                  }
                  className="luxury-input"
                >
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title} ({formatMoney(r.nightlyRate, currencySymbol)}/n)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
                  Check-In
                </label>
                <input
                  type="date"
                  required
                  value={walkIn.checkIn}
                  onChange={(e) =>
                    setWalkIn({ ...walkIn, checkIn: e.target.value })
                  }
                  className="luxury-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
                  Check-Out
                </label>
                <input
                  type="date"
                  required
                  value={walkIn.checkOut}
                  onChange={(e) =>
                    setWalkIn({ ...walkIn, checkOut: e.target.value })
                  }
                  className="luxury-input"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
                  Guest Name
                </label>
                <input
                  type="text"
                  required
                  value={walkIn.guestName}
                  onChange={(e) =>
                    setWalkIn({ ...walkIn, guestName: e.target.value })
                  }
                  className="luxury-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
                  Guest Email
                </label>
                <input
                  type="email"
                  required
                  value={walkIn.guestEmail}
                  onChange={(e) =>
                    setWalkIn({ ...walkIn, guestEmail: e.target.value })
                  }
                  className="luxury-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
                  Guest Phone
                </label>
                <input
                  type="tel"
                  required
                  value={walkIn.guestPhone}
                  onChange={(e) =>
                    setWalkIn({ ...walkIn, guestPhone: e.target.value })
                  }
                  className="luxury-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
                  Guests
                </label>
                <input
                  type="number"
                  min={1}
                  max={8}
                  value={walkIn.guestsCount}
                  onChange={(e) =>
                    setWalkIn({ ...walkIn, guestsCount: Number(e.target.value) })
                  }
                  className="luxury-input"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
                  Source
                </label>
                <select
                  value={walkIn.source}
                  onChange={(e) =>
                    setWalkIn({
                      ...walkIn,
                      source: e.target.value as "WALK_IN" | "PHONE",
                    })
                  }
                  className="luxury-input"
                >
                  <option value="WALK_IN">Walk-In</option>
                  <option value="PHONE">Phone Reservation</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
                  Payment Status
                </label>
                <select
                  value={walkIn.paymentStatus}
                  onChange={(e) =>
                    setWalkIn({
                      ...walkIn,
                      paymentStatus: e.target.value as "UNPAID" | "PAID",
                    })
                  }
                  className="luxury-input"
                >
                  <option value="UNPAID">Unpaid (Settle Later)</option>
                  <option value="PAID">Paid at Desk</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
                  Staff Notes
                </label>
                <textarea
                  rows={2}
                  value={walkIn.staffNotes}
                  onChange={(e) =>
                    setWalkIn({ ...walkIn, staffNotes: e.target.value })
                  }
                  className="luxury-input"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setWalkInOpen(false)}
                className="luxury-btn-outline"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={walkInSaving}
                className="luxury-btn-primary"
              >
                {walkInSaving ? "Creating..." : "Create Booking"}
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}
