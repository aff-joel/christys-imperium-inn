"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  CalendarOff,
  Upload,
  Loader2,
  X,
  Wrench,
} from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { formatMoney } from "@/lib/pricing";
import { formatDateDisplay } from "@/lib/availability";
import { useToast } from "@/components/ToastProvider";

interface BlockedDate {
  id: string;
  startDate: string;
  endDate: string;
  reason: string;
}

interface RoomAdminItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string;
  category: string;
  tags: string[];
  nightlyRate: number;
  squareFeet: number;
  bedType: string;
  maxOccupancy: number;
  amenities: string[];
  houseRules: string[];
  images: string[];
  featured: boolean;
  isActive: boolean;
  isMaintenance: boolean;
  blockedDates: BlockedDate[];
}

const EMPTY_FORM = {
  title: "",
  slug: "",
  subtitle: "",
  description: "",
  category: "Suite",
  tagsText: "Suite, Ocean View",
  nightlyRateDollars: 260,
  squareFeet: 480,
  bedType: "1 King Bed",
  maxOccupancy: 2,
  amenitiesText: "High-Speed Wi-Fi, Private Terrace, Rain Shower, Espresso Bar",
  houseRulesText: "Check-in 3:00 PM, Non-smoking indoors",
  imagesText: "/images/room-ocean-suite.jpg",
  featured: true,
  isActive: true,
  isMaintenance: false,
};

export default function AdminRoomsPage() {
  const { showToast } = useToast();
  const [rooms, setRooms] = useState<RoomAdminItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [blockModalRoom, setBlockModalRoom] = useState<RoomAdminItem | null>(null);
  const [blockForm, setBlockForm] = useState({
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10),
    reason: "Maintenance",
  });

  const loadRooms = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/rooms");
      const data = await res.json();
      setRooms(data.rooms || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRooms();
  }, [loadRooms]);

  function openNew() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEdit(r: RoomAdminItem) {
    setEditingId(r.id);
    setForm({
      title: r.title,
      slug: r.slug,
      subtitle: r.subtitle || "",
      description: r.description,
      category: r.category,
      tagsText: r.tags.join(", "),
      nightlyRateDollars: Math.round(r.nightlyRate / 100),
      squareFeet: r.squareFeet,
      bedType: r.bedType,
      maxOccupancy: r.maxOccupancy,
      amenitiesText: r.amenities.join(", "),
      houseRulesText: r.houseRules.join(", "),
      imagesText: r.images.join("\n"),
      featured: r.featured,
      isActive: r.isActive,
      isMaintenance: r.isMaintenance,
    });
    setModalOpen(true);
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");

      setForm((prev) => ({
        ...prev,
        imagesText: prev.imagesText.trim()
          ? `${prev.imagesText.trim()}\n${data.url}`
          : data.url,
      }));
      showToast({ type: "success", title: "Image Uploaded" });
    } catch (err) {
      showToast({
        type: "error",
        title: "Upload failed",
        message: err instanceof Error ? err.message : "Error",
      });
    } finally {
      setUploading(false);
    }
  }

  async function handleSaveRoom(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        slug: form.slug,
        subtitle: form.subtitle,
        description: form.description,
        category: form.category,
        tags: form.tagsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        nightlyRateDollars: Number(form.nightlyRateDollars),
        squareFeet: Number(form.squareFeet),
        bedType: form.bedType,
        maxOccupancy: Number(form.maxOccupancy),
        amenities: form.amenitiesText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        houseRules: form.houseRulesText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        images: form.imagesText
          .split(/\n|,/)
          .map((s) => s.trim())
          .filter(Boolean),
        featured: form.featured,
        isActive: form.isActive,
        isMaintenance: form.isMaintenance,
      };

      const url = editingId
        ? `/api/admin/rooms/${editingId}`
        : "/api/admin/rooms";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");

      showToast({
        type: "success",
        title: editingId ? "Room Updated" : "Room Created",
      });
      setModalOpen(false);
      loadRooms();
    } catch (err) {
      showToast({
        type: "error",
        title: "Save failed",
        message: err instanceof Error ? err.message : "Check fields",
      });
    } finally {
      setSaving(false);
    }
  }

  async function toggleFlag(
    r: RoomAdminItem,
    field: "isActive" | "isMaintenance"
  ) {
    const res = await fetch(`/api/admin/rooms/${r.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: !r[field] }),
    });
    if (res.ok) {
      showToast({ type: "success", title: "Room status updated" });
      loadRooms();
    }
  }

  async function handleDeleteRoom(r: RoomAdminItem) {
    if (!confirm(`Delete "${r.title}"?`)) return;
    const res = await fetch(`/api/admin/rooms/${r.id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      showToast({
        type: "error",
        title: "Cannot delete room",
        message: data.error,
      });
      return;
    }
    showToast({ type: "success", title: "Room deleted" });
    loadRooms();
  }

  async function handleBlockDates(e: React.FormEvent) {
    e.preventDefault();
    if (!blockModalRoom) return;
    const res = await fetch("/api/admin/blocked-dates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        roomId: blockModalRoom.id,
        ...blockForm,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast({ type: "error", title: "Failed", message: data.error });
      return;
    }
    showToast({ type: "success", title: "Dates blocked for suite" });
    setBlockModalRoom(null);
    loadRooms();
  }

  async function handleUnblock(blockId: string) {
    const res = await fetch(`/api/admin/blocked-dates?id=${blockId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      showToast({ type: "success", title: "Date block removed" });
      loadRooms();
    }
  }

  return (
    <AdminShell
      title="Room & Inventory Management"
      subtitle="Configure suites, nightly pricing, photos, maintenance & blocked dates"
      action={
        <button onClick={openNew} className="luxury-btn-primary py-2 text-xs">
          <Plus className="h-3.5 w-3.5" />
          Add New Room
        </button>
      }
    >
      {loading ? (
        <div className="flex items-center justify-center py-20 text-charcoal-600">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-bronze-500" />
          Loading inventory...
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {rooms.map((r) => (
            <div
              key={r.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-ivory-300 bg-white shadow-xs"
            >
              <div className="flex gap-4 p-5">
                <img
                  src={r.images[0] || "/images/room-ocean-suite.jpg"}
                  alt={r.title}
                  className="h-24 w-28 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-serif text-xl font-semibold text-charcoal-900">
                      {r.title}
                    </h2>
                    <span className="font-semibold text-bronze-700">
                      {formatMoney(r.nightlyRate)}/n
                    </span>
                  </div>
                  <p className="text-xs text-charcoal-500">
                    /{r.slug} • {r.squareFeet} sq ft • Max {r.maxOccupancy}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      onClick={() => toggleFlag(r, "isActive")}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        r.isActive
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-charcoal-200 text-charcoal-700"
                      }`}
                    >
                      {r.isActive ? "Active" : "Hidden"}
                    </button>
                    <button
                      onClick={() => toggleFlag(r, "isMaintenance")}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        r.isMaintenance
                          ? "bg-amber-100 text-amber-800"
                          : "bg-ivory-200 text-charcoal-600"
                      }`}
                    >
                      <Wrench className="h-3 w-3" />
                      {r.isMaintenance ? "Maintenance ON" : "Operational"}
                    </button>
                  </div>
                </div>
              </div>

              {r.blockedDates.length > 0 && (
                <div className="border-t border-ivory-200 bg-ivory-50 px-5 py-3 text-xs">
                  <p className="font-semibold text-charcoal-700">
                    Blocked Dates:
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {r.blockedDates.map((b) => (
                      <span
                        key={b.id}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-ivory-300 bg-white px-2.5 py-1 text-[11px]"
                      >
                        {formatDateDisplay(b.startDate)} →{" "}
                        {formatDateDisplay(b.endDate)} ({b.reason})
                        <button
                          onClick={() => handleUnblock(b.id)}
                          className="text-rose-600 hover:text-rose-800"
                          title="Remove block"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-ivory-200 px-5 py-3">
                <button
                  onClick={() => setBlockModalRoom(r)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-charcoal-700 hover:text-bronze-600"
                >
                  <CalendarOff className="h-3.5 w-3.5" />
                  Block Dates
                </button>
                <div className="flex gap-2">
                  <button
                    onClick={() => openEdit(r)}
                    className="inline-flex items-center gap-1 rounded-lg border border-ivory-300 px-3 py-1.5 text-xs font-medium hover:border-bronze-500"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteRoom(r)}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Room CRUD Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-900/50 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleSaveRoom}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-ivory-300 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-ivory-200 pb-4">
              <h2 className="font-serif text-2xl font-semibold">
                {editingId ? "Edit Suite" : "Create New Suite"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-charcoal-500 hover:bg-ivory-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
                  Room Title *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    setForm((p) => ({
                      ...p,
                      title,
                      slug: editingId
                        ? p.slug
                        : title
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, "-")
                            .replace(/^-|-$/g, ""),
                    }));
                  }}
                  className="luxury-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
                  URL Slug *
                </label>
                <input
                  type="text"
                  required
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  className="luxury-input font-mono text-xs"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
                  Subtitle
                </label>
                <input
                  type="text"
                  value={form.subtitle}
                  onChange={(e) =>
                    setForm({ ...form, subtitle: e.target.value })
                  }
                  className="luxury-input"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="luxury-input"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
                  Nightly Rate ($) *
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={form.nightlyRateDollars}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      nightlyRateDollars: Number(e.target.value),
                    })
                  }
                  className="luxury-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
                  Category *
                </label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  className="luxury-input"
                >
                  {["Ocean View", "Suite", "Work-Friendly", "Family"].map(
                    (c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
                  Square Feet
                </label>
                <input
                  type="number"
                  required
                  value={form.squareFeet}
                  onChange={(e) =>
                    setForm({ ...form, squareFeet: Number(e.target.value) })
                  }
                  className="luxury-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
                  Max Occupancy
                </label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  required
                  value={form.maxOccupancy}
                  onChange={(e) =>
                    setForm({ ...form, maxOccupancy: Number(e.target.value) })
                  }
                  className="luxury-input"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
                  Bed Type
                </label>
                <input
                  type="text"
                  required
                  value={form.bedType}
                  onChange={(e) =>
                    setForm({ ...form, bedType: e.target.value })
                  }
                  className="luxury-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
                  Tags (comma separated)
                </label>
                <input
                  type="text"
                  value={form.tagsText}
                  onChange={(e) =>
                    setForm({ ...form, tagsText: e.target.value })
                  }
                  className="luxury-input"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
                  Amenities (comma separated)
                </label>
                <input
                  type="text"
                  value={form.amenitiesText}
                  onChange={(e) =>
                    setForm({ ...form, amenitiesText: e.target.value })
                  }
                  className="luxury-input"
                />
              </div>

              <div className="sm:col-span-2">
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-xs font-semibold uppercase text-charcoal-700">
                    Photo URLs (one per line)
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-ivory-300 bg-ivory-100 px-3 py-1 text-xs font-medium hover:bg-ivory-200">
                    <Upload className="h-3.5 w-3.5 text-bronze-600" />
                    {uploading ? "Uploading..." : "Upload Photo"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                <textarea
                  rows={2}
                  value={form.imagesText}
                  onChange={(e) =>
                    setForm({ ...form, imagesText: e.target.value })
                  }
                  className="luxury-input font-mono text-xs"
                />
              </div>

              <div className="flex flex-wrap gap-5 sm:col-span-2">
                <label className="flex items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) =>
                      setForm({ ...form, featured: e.target.checked })
                    }
                  />
                  Featured on Homepage
                </label>
                <label className="flex items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) =>
                      setForm({ ...form, isActive: e.target.checked })
                    }
                  />
                  Active & Bookable
                </label>
                <label className="flex items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={form.isMaintenance}
                    onChange={(e) =>
                      setForm({ ...form, isMaintenance: e.target.checked })
                    }
                  />
                  Maintenance Hold
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3 border-t border-ivory-200 pt-4">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="luxury-btn-outline"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="luxury-btn-primary"
              >
                {saving ? "Saving..." : "Save Suite"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Block Dates Modal */}
      {blockModalRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-900/50 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleBlockDates}
            className="w-full max-w-md rounded-2xl border border-ivory-300 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-ivory-200 pb-3">
              <h3 className="font-serif text-xl font-semibold">
                Block Dates — {blockModalRoom.title}
              </h3>
              <button
                type="button"
                onClick={() => setBlockModalRoom(null)}
                className="rounded p-1 hover:bg-ivory-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
                  Start Date
                </label>
                <input
                  type="date"
                  required
                  value={blockForm.startDate}
                  onChange={(e) =>
                    setBlockForm({ ...blockForm, startDate: e.target.value })
                  }
                  className="luxury-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
                  End Date
                </label>
                <input
                  type="date"
                  required
                  value={blockForm.endDate}
                  onChange={(e) =>
                    setBlockForm({ ...blockForm, endDate: e.target.value })
                  }
                  className="luxury-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
                  Reason
                </label>
                <input
                  type="text"
                  required
                  value={blockForm.reason}
                  onChange={(e) =>
                    setBlockForm({ ...blockForm, reason: e.target.value })
                  }
                  className="luxury-input"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setBlockModalRoom(null)}
                className="luxury-btn-outline"
              >
                Cancel
              </button>
              <button type="submit" className="luxury-btn-primary">
                Block Dates
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}
