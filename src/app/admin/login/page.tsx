"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Loader2, Compass, ArrowLeft } from "lucide-react";
import { useToast } from "@/components/ToastProvider";

export default function AdminLoginPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [email, setEmail] = useState("admin@christysimperium.com");
  const [password, setPassword] = useState("ImperiumAdmin2026!");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Sign-in failed.");

      showToast({
        type: "success",
        title: `Welcome back, ${data.user.name}`,
      });
      router.push("/admin");
      router.refresh();
    } catch (err) {
      showToast({
        type: "error",
        title: "Authentication Failed",
        message: err instanceof Error ? err.message : "Invalid credentials.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-ivory-100 px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-ivory-300 bg-white p-8 shadow-xl">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-bronze-400/50 bg-ivory-100 text-bronze-600">
            <Compass className="h-6 w-6" />
          </div>
          <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-bronze-600">
            Christy&apos;s Imperium Inn • Anomabo
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-charcoal-900">
            Staff & Admin Portal
          </h1>
          <p className="mt-2 text-xs text-charcoal-600">
            Protected operations console for reservations, rooms, and concierge.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="luxury-input"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="luxury-input"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="luxury-btn-primary mt-2 w-full"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Verifying...
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" />
                Sign In to Console
              </>
            )}
          </button>
        </form>

        <div className="mt-6 rounded-xl border border-ivory-200 bg-ivory-50 p-3.5 text-xs text-charcoal-700">
          <p className="font-semibold text-charcoal-900">Demo Seeded Admin</p>
          <p className="mt-1 font-mono text-[11px]">
            Email: admin@christysimperium.com
            <br />
            Password: ImperiumAdmin2026!
          </p>
        </div>

        <div className="mt-5 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-charcoal-600 hover:text-bronze-600"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
