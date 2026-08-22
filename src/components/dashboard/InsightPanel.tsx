"use client";
import { Brain, TrendingUp, Eye, Wind, Thermometer } from "lucide-react";
import { SignalChip } from "@/components/ui/SignalChip";
import type { AIPrediction } from "@/lib/types";

interface Props {
  prediction: AIPrediction;
}

export function InsightPanel({ prediction }: Props) {
  const confidence = Math.round(prediction.confidence * 100);

  const signals = prediction.dominantSignals.slice(0, 3).map((sig, i) => {
    const icon = i === 0 ? Eye : i === 1 ? Wind : Thermometer;
    const status = sig.toLowerCase().includes("high") || sig.toLowerCase().includes("rapid") || sig.toLowerCase().includes("acceler")
      ? "HIGH"
      : sig.toLowerCase().includes("rising") || sig.toLowerCase().includes("elevated") || sig.toLowerCase().includes("+")
      ? "MEDIUM"
      : "STABLE";
    return { label: sig, status, icon };
  });

  return (
    <div
      className="rounded-2xl border border-[#1E3A28] bg-[#112418] p-6 relative overflow-hidden"
      style={{ borderLeft: "3px solid #2ECC71" }}
    >
      {/* Subtle glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at top left, rgba(46,204,113,0.04) 0%, transparent 60%)",
        }}
      />

      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2ECC71]/15">
            <Brain className="h-4 w-4 text-[#2ECC71]" />
          </div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#4A6741]">NAVYA Insight</span>
        </div>
        <div
          className="rounded-full px-2.5 py-1 text-[10px] font-bold"
          style={{
            backgroundColor: "rgba(46,204,113,0.12)",
            color: "#2ECC71",
            border: "1px solid rgba(46,204,113,0.3)",
            fontFamily: "'JetBrains Mono', monospace",
          }}
        >
          {confidence}% CONFIDENCE
        </div>
      </div>

      {/* Explanation */}
      <p className="text-sm leading-7 text-[#ECF0F1] mb-5">{prediction.explanation}</p>

      {/* Signal chips */}
      <div className="flex flex-wrap gap-2">
        {signals.map((s, i) => (
          <SignalChip
            key={i}
            label={s.label}
            status={s.status as "STABLE" | "MEDIUM" | "HIGH"}
            icon={s.icon}
          />
        ))}
      </div>

      {/* Contribution breakdown */}
      <div className="mt-5 border-t border-[#1E3A28] pt-4 grid grid-cols-3 gap-3">
        {[
          { label: "Visual", value: Math.round(prediction.visualContribution * 100) },
          { label: "Sensors", value: Math.round(prediction.sensorContribution * 100) },
          { label: "Trend", value: Math.round(prediction.trendContribution * 100) },
        ].map(({ label, value }) => (
          <div key={label}>
            <div className="text-[10px] text-[#4A6741] uppercase tracking-wider mb-1.5">{label}</div>
            <div className="h-1.5 rounded-full bg-[#1E3A28] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#2ECC71]"
                style={{ width: `${value}%`, opacity: 0.7 }}
              />
            </div>
            <div
              className="text-xs text-[#7F8C8D] mt-1"
              style={{ fontFamily: "'JetBrains Mono', monospace" }}
            >
              {value}%
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
