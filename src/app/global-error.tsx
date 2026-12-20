"use client";

import React from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-[#FDFCF9] px-4 text-[#1C1917]">
        <div className="w-full max-w-md rounded-2xl border border-[#E6DDD0] bg-white p-8 text-center shadow-md">
          <h1 className="font-serif text-2xl font-semibold">
            Christy&apos;s Imperium Inn
          </h1>
          <p className="mt-2 text-sm text-[#44403C]">
            A temporary server error occurred. Please reload the page.
          </p>
          {error?.digest && (
            <p className="mt-2 font-mono text-xs text-[#78716C]">
              Digest: {error.digest}
            </p>
          )}
          <button
            onClick={() => reset()}
            className="mt-5 rounded-lg bg-[#1C1917] px-5 py-2.5 text-sm font-medium text-white"
          >
            Reload Page
          </button>
        </div>
      </body>
    </html>
  );
}
