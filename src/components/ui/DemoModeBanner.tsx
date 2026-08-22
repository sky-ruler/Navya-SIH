"use client";
import { FlaskConical } from "lucide-react";

export function DemoModeBanner() {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(243,156,18,0.3)] bg-[rgba(243,156,18,0.1)] px-3 py-1.5">
      <FlaskConical className="h-3.5 w-3.5 shrink-0 text-[#F39C12]" />
      <span className="text-xs font-semibold text-[#F39C12]">Demo Mode — Simulated data</span>
    </div>
  );
}
