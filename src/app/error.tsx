"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ivory-50 px-4 py-16 text-charcoal-900">
      <div className="w-full max-w-md rounded-3xl border border-ivory-300 bg-white p-8 text-center shadow-lg">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-700">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-serif text-2xl font-semibold">
          Temporary Service Interruption
        </h1>
        <p className="mt-2 text-sm text-charcoal-700">
          We encountered an unexpected server issue loading this page. Please
          try again or return to the homepage.
        </p>
        {error?.digest && (
          <p className="mt-3 font-mono text-[11px] text-charcoal-500">
            Reference: {error.digest}
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button onClick={() => reset()} className="luxury-btn-primary">
            <RotateCcw className="h-4 w-4" />
            Try Again
          </button>
          <Link href="/" className="luxury-btn-outline">
            <Home className="h-4 w-4" />
            Homepage
          </Link>
        </div>
      </div>
    </div>
  );
}
