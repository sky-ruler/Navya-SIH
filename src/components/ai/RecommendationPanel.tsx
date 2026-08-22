"use client";
import { Eye, ShoppingCart, Package, Wrench, Search, ArrowRight } from "lucide-react";
import type { AIPrediction } from "@/lib/types";
import { RISK_COLOR, RISK_BG } from "@/lib/utils";

const REC_CONFIG = {
  MONITOR:          { icon: Eye,          title: "Continue Monitoring",       desc: "Produce is within safe thresholds. Maintain storage and check again in 24 hours.", color: "#2D7A4F" },
  PRIORITIZE_SALE:  { icon: ShoppingCart, title: "Prioritize for Sale",       desc: "Risk is elevated. Move this batch to market or buyers as soon as possible.", color: "#D4720A" },
  MOVE_STORAGE:     { icon: Package,      title: "Move to Better Storage",    desc: "Transfer to cooler or better-ventilated storage immediately to slow deterioration.", color: "#1565C0" },
  PROCESS_FIRST:    { icon: Wrench,       title: "Process First",             desc: "Process into value-added products (pulp, pickle, dried) without further delay.", color: "#C62828" },
  INSPECT_IMMEDIATE:{ icon: Search,       title: "Inspect Immediately",       desc: "Inspect the batch now. Separate any deteriorated units before they affect the rest.", color: "#B71C1C" },
};

export function RecommendationPanel({ prediction }: { prediction: AIPrediction }) {
  const rec = REC_CONFIG[prediction.recommendationCode];
  const Icon = rec.icon;

  return (
    <div className="rounded-2xl border-2 p-5 space-y-4" style={{ borderColor: `${rec.color}40`, backgroundColor: `${rec.color}05` }}>
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold uppercase tracking-wider" style={{ color: rec.color }}>Recommended Action</p>
      </div>

      {/* Action */}
      <div className="flex items-start gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl"
          style={{ backgroundColor: `${rec.color}15`, border: `2px solid ${rec.color}30` }}>
          <Icon className="h-7 w-7" style={{ color: rec.color }} />
        </div>
        <div>
          <h3 className="text-xl font-black text-[#1A2E1A] leading-tight">{rec.title}</h3>
          <p className="mt-1.5 text-sm leading-6 text-[#4A6A4A]">{rec.desc}</p>
        </div>
      </div>

      {/* NAVYA's specific message */}
      <div className="rounded-xl border px-4 py-3 text-sm text-[#4A6A4A] leading-6"
        style={{ borderColor: `${rec.color}30`, backgroundColor: `${rec.color}08` }}>
        <span className="font-bold" style={{ color: rec.color }}>NAVYA says: </span>
        {prediction.recommendation}
      </div>

      {/* CTA */}
      <button
        className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-base font-bold transition-all hover:opacity-90 active:scale-[0.99]"
        style={{ backgroundColor: rec.color, color: "white" }}>
        Take Action <ArrowRight className="h-5 w-5" />
      </button>
    </div>
  );
}
