"use client";

import React, { useEffect, useState } from "react";
import { Save, Loader2 } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { useToast } from "@/components/ToastProvider";

export default function AdminSettingsPage() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    hotelName: "Christy's Imperium Inn",
    location: "Anomabo, Central Region, Ghana",
    tagline: "Coastal Serenity, Timeless Heritage",
    taxRatePercent: 12.5,
    serviceFeeDollars: 25,
    checkInTime: "15:00",
    checkOutTime: "11:00",
    contactEmail: "concierge@christysimperium.com",
    contactPhone: "+233 30 294 8810",
    currencySymbol: "$",
    currencyCode: "ghs",
  });

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) {
          setForm({
            hotelName: d.settings.hotelName,
            location: d.settings.location,
            tagline: d.settings.tagline,
            taxRatePercent: d.settings.taxRatePercent,
            serviceFeeDollars: Math.round(d.settings.serviceFeeFlat / 100),
            checkInTime: d.settings.checkInTime,
            checkOutTime: d.settings.checkOutTime,
            contactEmail: d.settings.contactEmail,
            contactPhone: d.settings.contactPhone,
            currencySymbol: d.settings.currencySymbol,
            currencyCode: d.settings.currencyCode,
          });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save settings");
      showToast({
        type: "success",
        title: "Hotel Settings Saved",
        message: "Rates, taxes, and branding updated across the site.",
      });
    } catch (err) {
      showToast({
        type: "error",
        title: "Save failed",
        message: err instanceof Error ? err.message : "Error",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell
      title="Hotel Settings"
      subtitle="Configure property branding, taxes, fees, check-in/out times, and currency"
    >
      {loading ? (
        <div className="flex items-center justify-center py-20 text-charcoal-600">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-bronze-500" />
          Loading settings...
        </div>
      ) : (
        <form
          onSubmit={handleSave}
          className="max-w-3xl rounded-2xl border border-ivory-300 bg-white p-6 shadow-xs sm:p-8"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
                Hotel Name
              </label>
              <input
                type="text"
                required
                value={form.hotelName}
                onChange={(e) =>
                  setForm({ ...form, hotelName: e.target.value })
                }
                className="luxury-input"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
                Location
              </label>
              <input
                type="text"
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="luxury-input"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
                Hero Tagline
              </label>
              <input
                type="text"
                required
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className="luxury-input"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
                Tax Rate (%)
              </label>
              <input
                type="number"
                step="0.1"
                min={0}
                max={50}
                required
                value={form.taxRatePercent}
                onChange={(e) =>
                  setForm({ ...form, taxRatePercent: Number(e.target.value) })
                }
                className="luxury-input"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
                Flat Resort Service Fee
              </label>
              <input
                type="number"
                min={0}
                required
                value={form.serviceFeeDollars}
                onChange={(e) =>
                  setForm({
                    ...form,
                    serviceFeeDollars: Number(e.target.value),
                  })
                }
                className="luxury-input"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
                Check-In Time
              </label>
              <input
                type="text"
                required
                value={form.checkInTime}
                onChange={(e) =>
                  setForm({ ...form, checkInTime: e.target.value })
                }
                className="luxury-input"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
                Check-Out Time
              </label>
              <input
                type="text"
                required
                value={form.checkOutTime}
                onChange={(e) =>
                  setForm({ ...form, checkOutTime: e.target.value })
                }
                className="luxury-input"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
                Contact Email
              </label>
              <input
                type="email"
                required
                value={form.contactEmail}
                onChange={(e) =>
                  setForm({ ...form, contactEmail: e.target.value })
                }
                className="luxury-input"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
                Contact Phone
              </label>
              <input
                type="text"
                required
                value={form.contactPhone}
                onChange={(e) =>
                  setForm({ ...form, contactPhone: e.target.value })
                }
                className="luxury-input"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
                Currency Symbol
              </label>
              <input
                type="text"
                required
                value={form.currencySymbol}
                onChange={(e) =>
                  setForm({ ...form, currencySymbol: e.target.value })
                }
                className="luxury-input"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-charcoal-700">
                Paystack Currency Code (e.g. ghs, usd, ngn)
              </label>
              <input
                type="text"
                required
                value={form.currencyCode}
                onChange={(e) =>
                  setForm({
                    ...form,
                    currencyCode: e.target.value.toLowerCase(),
                  })
                }
                className="luxury-input lowercase"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="luxury-btn-primary mt-6"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Hotel Settings
              </>
            )}
          </button>
        </form>
      )}
    </AdminShell>
  );
}
