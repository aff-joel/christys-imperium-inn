"use client";

import React from "react";
import { Printer } from "lucide-react";

export function PrintButton({ label = "Print Receipt" }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="luxury-btn-outline"
    >
      <Printer className="h-4 w-4" />
      {label}
    </button>
  );
}
