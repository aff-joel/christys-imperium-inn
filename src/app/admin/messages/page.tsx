"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Mail, Check, MessageSquareReply, Loader2 } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { formatDateDisplay } from "@/lib/availability";
import { useToast } from "@/components/ToastProvider";

interface ContactMsg {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  status: "UNREAD" | "READ" | "REPLIED";
  staffNote: string | null;
  createdAt: string;
}

export default function AdminMessagesPage() {
  const { showToast } = useToast();
  const [messages, setMessages] = useState<ContactMsg[]>([]);
  const [loading, setLoading] = useState(true);
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});

  const loadMessages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/messages");
      const data = await res.json();
      const list: ContactMsg[] = data.messages || [];
      setMessages(list);
      const drafts: Record<string, string> = {};
      list.forEach((m) => {
        drafts[m.id] = m.staffNote || "";
      });
      setNotesDraft(drafts);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  async function updateMsg(
    id: string,
    status: "UNREAD" | "READ" | "REPLIED",
    staffNote?: string
  ) {
    const res = await fetch("/api/admin/messages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status, staffNote }),
    });
    if (res.ok) {
      showToast({ type: "success", title: `Marked as ${status}` });
      loadMessages();
    }
  }

  return (
    <AdminShell
      title="Guest Messages Inbox"
      subtitle="Inquiries submitted from the public concierge contact form"
    >
      {loading ? (
        <div className="flex items-center justify-center py-20 text-charcoal-600">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-bronze-500" />
          Loading messages...
        </div>
      ) : messages.length === 0 ? (
        <div className="rounded-2xl border border-ivory-300 bg-white p-12 text-center text-sm text-charcoal-600">
          No guest inquiries yet.
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`rounded-2xl border bg-white p-6 shadow-xs ${
                m.status === "UNREAD"
                  ? "border-bronze-400 ring-1 ring-bronze-300/40"
                  : "border-ivory-300"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-bronze-600" />
                    <h2 className="font-serif text-xl font-semibold">
                      {m.subject}
                    </h2>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        m.status === "UNREAD"
                          ? "bg-amber-100 text-amber-800"
                          : m.status === "REPLIED"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-ivory-200 text-charcoal-700"
                      }`}
                    >
                      {m.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-charcoal-500">
                    From <strong>{m.name}</strong> ({m.email}
                    {m.phone ? ` • ${m.phone}` : ""}) • Received{" "}
                    {formatDateDisplay(m.createdAt)}
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => updateMsg(m.id, "READ", notesDraft[m.id])}
                    className="luxury-btn-outline py-1.5 text-xs"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Mark Read
                  </button>
                  <button
                    onClick={() => updateMsg(m.id, "REPLIED", notesDraft[m.id])}
                    className="luxury-btn-primary py-1.5 text-xs"
                  >
                    <MessageSquareReply className="h-3.5 w-3.5" />
                    Mark Replied
                  </button>
                </div>
              </div>

              <p className="mt-4 rounded-xl bg-ivory-50 p-4 text-sm leading-relaxed text-charcoal-800">
                {m.message}
              </p>

              <div className="mt-4 flex gap-2">
                <input
                  type="text"
                  placeholder="Add internal concierge note..."
                  value={notesDraft[m.id] || ""}
                  onChange={(e) =>
                    setNotesDraft({ ...notesDraft, [m.id]: e.target.value })
                  }
                  className="luxury-input text-xs"
                />
                <button
                  onClick={() => updateMsg(m.id, m.status, notesDraft[m.id])}
                  className="luxury-btn-outline shrink-0 py-2 text-xs"
                >
                  Save Note
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
