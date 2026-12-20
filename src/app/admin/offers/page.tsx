"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Plus, Trash2, Loader2 } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { formatMoney } from "@/lib/pricing";
import { formatDateDisplay } from "@/lib/availability";
import { useToast } from "@/components/ToastProvider";

interface AddOnItem {
  id: string;
  name: string;
  description: string;
  price: number;
  perNight: boolean;
  isActive: boolean;
}

interface PromoItem {
  id: string;
  code: string;
  description: string | null;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  expiresAt: string | null;
  maxUses: number | null;
  usedCount: number;
  isActive: boolean;
}

export default function AdminOffersPage() {
  const { showToast } = useToast();
  const [addOns, setAddOns] = useState<AddOnItem[]>([]);
  const [promos, setPromos] = useState<PromoItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [newAddOn, setNewAddOn] = useState({
    name: "",
    description: "",
    priceDollars: 35,
    perNight: false,
  });

  const [newPromo, setNewPromo] = useState({
    code: "",
    description: "",
    discountType: "PERCENTAGE" as "PERCENTAGE" | "FIXED",
    discountValue: 15,
    expiresAt: "",
    maxUses: "",
  });

  const loadOffers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/offers");
      const data = await res.json();
      setAddOns(data.addOns || []);
      setPromos(data.promoCodes || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOffers();
  }, [loadOffers]);

  async function createAddOn(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/offers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "addon", ...newAddOn, isActive: true }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast({ type: "error", title: "Error", message: data.error });
      return;
    }
    showToast({ type: "success", title: "Add-on created" });
    setNewAddOn({ name: "", description: "", priceDollars: 35, perNight: false });
    loadOffers();
  }

  async function createPromo(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/offers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "promo",
        code: newPromo.code,
        description: newPromo.description,
        discountType: newPromo.discountType,
        discountValue: Number(newPromo.discountValue),
        expiresAt: newPromo.expiresAt || null,
        maxUses: newPromo.maxUses ? Number(newPromo.maxUses) : null,
        isActive: true,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast({ type: "error", title: "Error", message: data.error });
      return;
    }
    showToast({ type: "success", title: "Promo code created" });
    setNewPromo({
      code: "",
      description: "",
      discountType: "PERCENTAGE",
      discountValue: 15,
      expiresAt: "",
      maxUses: "",
    });
    loadOffers();
  }

  async function toggleActive(
    id: string,
    kind: "addon" | "promo",
    current: boolean
  ) {
    await fetch(`/api/admin/offers/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, isActive: !current }),
    });
    loadOffers();
  }

  async function removeOffer(id: string, kind: "addon" | "promo") {
    await fetch(`/api/admin/offers/${id}?kind=${kind}`, { method: "DELETE" });
    showToast({ type: "info", title: "Updated offer" });
    loadOffers();
  }

  return (
    <AdminShell
      title="Add-ons & Promo Codes"
      subtitle="Manage guest stay enhancements and promotional discount codes"
    >
      {loading ? (
        <div className="flex items-center justify-center py-20 text-charcoal-600">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-bronze-500" />
          Loading offers...
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Add-ons Section */}
          <section className="space-y-5">
            <form
              onSubmit={createAddOn}
              className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-xs"
            >
              <h2 className="font-serif text-xl font-semibold">
                Create Guest Add-on
              </h2>
              <div className="mt-4 space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Title (e.g. Private Beach Bonfire)"
                  value={newAddOn.name}
                  onChange={(e) =>
                    setNewAddOn({ ...newAddOn, name: e.target.value })
                  }
                  className="luxury-input"
                />
                <input
                  type="text"
                  required
                  placeholder="Short description..."
                  value={newAddOn.description}
                  onChange={(e) =>
                    setNewAddOn({ ...newAddOn, description: e.target.value })
                  }
                  className="luxury-input"
                />
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <label className="mb-1 block text-xs text-charcoal-600">
                      Price ($)
                    </label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={newAddOn.priceDollars}
                      onChange={(e) =>
                        setNewAddOn({
                          ...newAddOn,
                          priceDollars: Number(e.target.value),
                        })
                      }
                      className="luxury-input"
                    />
                  </div>
                  <label className="mt-5 flex items-center gap-2 text-xs font-medium">
                    <input
                      type="checkbox"
                      checked={newAddOn.perNight}
                      onChange={(e) =>
                        setNewAddOn({ ...newAddOn, perNight: e.target.checked })
                      }
                    />
                    Charge per night
                  </label>
                </div>
                <button type="submit" className="luxury-btn-primary w-full py-2 text-xs">
                  <Plus className="h-3.5 w-3.5" />
                  Add Guest Extra
                </button>
              </div>
            </form>

            <div className="space-y-3">
              {addOns.map((a) => (
                <div
                  key={a.id}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-ivory-300 bg-white p-4"
                >
                  <div>
                    <p className="font-semibold text-charcoal-900">
                      {a.name}{" "}
                      <span className="text-bronze-700">
                        ({formatMoney(a.price)} {a.perNight ? "/ night" : "/ stay"})
                      </span>
                    </p>
                    <p className="mt-1 text-xs text-charcoal-600">
                      {a.description}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      onClick={() => toggleActive(a.id, "addon", a.isActive)}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        a.isActive
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-ivory-200 text-charcoal-600"
                      }`}
                    >
                      {a.isActive ? "Active" : "Paused"}
                    </button>
                    <button
                      onClick={() => removeOffer(a.id, "addon")}
                      className="text-rose-600 hover:text-rose-800"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Promo Codes Section */}
          <section className="space-y-5">
            <form
              onSubmit={createPromo}
              className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-xs"
            >
              <h2 className="font-serif text-xl font-semibold">
                Create Promo Code
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder="Code (e.g. SUNSET20)"
                  value={newPromo.code}
                  onChange={(e) =>
                    setNewPromo({
                      ...newPromo,
                      code: e.target.value.toUpperCase(),
                    })
                  }
                  className="luxury-input font-mono uppercase"
                />
                <select
                  value={newPromo.discountType}
                  onChange={(e) =>
                    setNewPromo({
                      ...newPromo,
                      discountType: e.target.value as "PERCENTAGE" | "FIXED",
                    })
                  }
                  className="luxury-input"
                >
                  <option value="PERCENTAGE">Percentage (%)</option>
                  <option value="FIXED">Flat Credit ($)</option>
                </select>
                <input
                  type="number"
                  min={1}
                  required
                  placeholder="Value"
                  value={newPromo.discountValue}
                  onChange={(e) =>
                    setNewPromo({
                      ...newPromo,
                      discountValue: Number(e.target.value),
                    })
                  }
                  className="luxury-input"
                />
                <input
                  type="date"
                  value={newPromo.expiresAt}
                  onChange={(e) =>
                    setNewPromo({ ...newPromo, expiresAt: e.target.value })
                  }
                  className="luxury-input"
                />
                <input
                  type="text"
                  placeholder="Description..."
                  value={newPromo.description}
                  onChange={(e) =>
                    setNewPromo({ ...newPromo, description: e.target.value })
                  }
                  className="luxury-input sm:col-span-2"
                />
                <button
                  type="submit"
                  className="luxury-btn-primary py-2 text-xs sm:col-span-2"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Create Promo Code
                </button>
              </div>
            </form>

            <div className="space-y-3">
              {promos.map((p) => (
                <div
                  key={p.id}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-ivory-300 bg-white p-4"
                >
                  <div>
                    <p className="font-mono text-sm font-bold text-charcoal-900">
                      {p.code}{" "}
                      <span className="font-sans text-xs font-semibold text-bronze-700">
                        (
                        {p.discountType === "PERCENTAGE"
                          ? `${p.discountValue}% off`
                          : `${formatMoney(p.discountValue)} off`}
                        )
                      </span>
                    </p>
                    <p className="mt-1 text-xs text-charcoal-600">
                      {p.description || "Seasonal offer"} • Used {p.usedCount}
                      {p.maxUses ? `/${p.maxUses}` : ""} times
                      {p.expiresAt
                        ? ` • Expires ${formatDateDisplay(p.expiresAt)}`
                        : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      onClick={() => toggleActive(p.id, "promo", p.isActive)}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        p.isActive
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-ivory-200 text-charcoal-600"
                      }`}
                    >
                      {p.isActive ? "Active" : "Disabled"}
                    </button>
                    <button
                      onClick={() => removeOffer(p.id, "promo")}
                      className="text-rose-600 hover:text-rose-800"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </AdminShell>
  );
}
