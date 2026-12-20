"use client";

import React, { useState } from "react";
import { MapPin, Phone, Mail, Clock, Send, Loader2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useToast } from "@/components/ToastProvider";

export default function ContactPage() {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send message");

      setSent(true);
      setForm({ name: "", email: "", phone: "", subject: "", message: "" });
      showToast({
        type: "success",
        title: "Inquiry Received",
        message: "Our Anomabo concierge team will reply shortly.",
      });
    } catch (err) {
      showToast({
        type: "error",
        title: "Could not send message",
        message: err instanceof Error ? err.message : "Please try again.",
      });
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="min-h-screen bg-ivory-50 text-charcoal-900">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 pb-20 pt-28 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bronze-600">
              Concierge Desk
            </p>
            <h1 className="mt-2 font-serif text-4xl font-semibold sm:text-5xl">
              Connect With Us
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-charcoal-700 sm:text-base">
              Reach our Anomabo sanctuary team for private airport transfers,
              group retreats, dining reservations, or custom coastal itineraries.
            </p>

            <div className="mt-8 space-y-5 rounded-2xl border border-ivory-300 bg-white p-6 shadow-sm">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 text-bronze-600" />
                <div>
                  <p className="text-sm font-semibold">Location</p>
                  <p className="text-sm text-charcoal-700">
                    Oceanfront Ridge Road, Anomabo, Central Region, Ghana
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 text-bronze-600" />
                <div>
                  <p className="text-sm font-semibold">Concierge Line</p>
                  <p className="text-sm text-charcoal-700">+233 30 294 8810</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 text-bronze-600" />
                <div>
                  <p className="text-sm font-semibold">Email</p>
                  <p className="text-sm text-charcoal-700">
                    concierge@christysimperium.com
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 text-bronze-600" />
                <div>
                  <p className="text-sm font-semibold">Reception Hours</p>
                  <p className="text-sm text-charcoal-700">
                    24/7 Front Desk • Check-in 3:00 PM / Check-out 11:00 AM
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-sm sm:p-8"
            >
              <h2 className="font-serif text-2xl font-semibold">
                Send a Private Message
              </h2>

              {sent && (
                <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                  Thank you for writing to Christy’s Imperium Inn. Your message
                  has been logged in our concierge inbox.
                </div>
              )}

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="luxury-input"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="luxury-input"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                    Phone (Optional)
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="luxury-input"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                    Subject *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Private dinner, transfer, group stay..."
                    value={form.subject}
                    onChange={(e) =>
                      setForm({ ...form, subject: e.target.value })
                    }
                    className="luxury-input"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                    Message *
                  </label>
                  <textarea
                    rows={5}
                    required
                    value={form.message}
                    onChange={(e) =>
                      setForm({ ...form, message: e.target.value })
                    }
                    className="luxury-input"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={sending}
                className="luxury-btn-primary mt-6"
              >
                {sending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Send to Concierge
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
