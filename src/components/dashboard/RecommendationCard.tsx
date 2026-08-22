"use client";
import { AlertTriangle, CheckCircle, History, ArrowRight } from "lucide-react";
import { RISK_COLOR, RISK_BG, RISK_BORDER } from "@/lib/utils";
import type { AIPrediction } from "@/lib/types";
import Link from "next/link";

interface Props {
  prediction: AIPrediction;
  batchId: string;
}

const RECOMMENDATION_DISPLAY: Record<string, { title: string; subtitle: string }> = {
  MONITOR:           { title: "Continue Monitoring",          subtitle: "No immediate action needed." },
  PRIORITIZE_SALE:   { title: "Prioritize This Batch",        subtitle: "Move this batch to market or cold storage immediately." },
  MOVE_STORAGE:      { title: "Move to Better Storage",       subtitle: "Transfer to cooler, lower-humidity conditions now." },
  PROCESS_FIRST:     { title: "Process Immediately",          subtitle: "Pulp, pickle, or process before further deterioration." },
  INSPECT_IMMEDIATE: { title: "Inspect Now",                  subtitle: "Manual inspection required. Do not delay." },
};

export function RecommendationCard({ prediction, batchId }: Props) {
  const risk = prediction.riskLevel;
  const color  = RISK_COLOR[risk];
  const bg     = RISK_BG[risk];
  const border = RISK_BORDER[risk];
  const display = RECOMMENDATION_DISPLAY[prediction.recommendationCode] ?? {
    title: prediction.recommendationCode,
    subtitle: prediction.recommendation,
  };

  const isUrgent = risk === "HIGH" || risk === "VERY_HIGH";

  return (
    <div
      className="rounded-2xl border p-6 relative overflow-hidden"
      style={{
        borderColor: border,
        backgroundColor: bg,
        borderLeft: `4px solid ${color}`,
      }}
    >
      {/* Bg glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse at top left, ${color}08 0%, transparent 60%)`,
        }}
      />

      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <div
          className="flex h-8 w-8 items-center justify-center rounded-xl"
          style={{ backgroundColor: `${color}20` }}
        >
          {isUrgent
            ? <AlertTriangle className="h-4.5 w-4.5" style={{ color }} />
            : <CheckCircle className="h-4.5 w-4.5" style={{ color }} />
          }
        </div>
        <span
          className="text-[10px] font-bold uppercase tracking-widest"
          style={{ color: `${color}cc` }}
        >
          Recommended Action
        </span>
      </div>

      {/* Main action text */}
      <h2
        className="text-2xl font-black mb-2"
        style={{ color }}
      >
        {display.title.toUpperCase()}
      </h2>

      {/* Explanation */}
      <p className="text-sm leading-6 text-[#ECF0F1]/80 mb-2">{display.subtitle}</p>
      <p className="text-sm leading-6 text-[#7F8C8D] mb-6">{prediction.recommendation}</p>

      {/* Buttons */}
      <div className="flex flex-wrap gap-3">
        <button
          className="flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-white transition-all hover:opacity-90 active:scale-95"
          style={{ backgroundColor: color }}
        >
          <CheckCircle className="h-4 w-4" />
          Mark as Actioned
        </button>
        <Link
          href={`/batches/${batchId}/story`}
          className="flex items-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-bold transition-all hover:bg-white/5"
          style={{ borderColor: border, color }}
        >
          <History className="h-4 w-4" />
          View Batch History
          <ArrowRight className="h-4 w-4 opacity-60" />
        </Link>
      </div>
    </div>
  );
}
