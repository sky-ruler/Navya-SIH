"use client";
import { Eye, Wind, Thermometer, TrendingUp } from "lucide-react";
import type { AIPrediction } from "@/lib/types";
import { RISK_COLOR } from "@/lib/utils";

interface Props { prediction: AIPrediction; }

function SignalBar({ label, value, color, icon: Icon, description }: {
  label: string; value: number; color: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  description: string;
}) {
  const pct = Math.round(value * 100);
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg" style={{ backgroundColor: `${color}18` }}>
            <Icon className="h-3.5 w-3.5" style={{ color }} />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#1A2E1A]">{label}</p>
            <p className="text-[10px] text-[#7A9A7A]">{description}</p>
          </div>
        </div>
        <span className="text-lg font-black" style={{ color }}>{pct}%</span>
      </div>
      <div className="h-2.5 rounded-full bg-[#E8F0E8] overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color}aa, ${color})` }}
        />
      </div>
    </div>
  );
}

export function MultiSignalAnalysis({ prediction }: Props) {
  const riskColor = RISK_COLOR[prediction.riskLevel];

  const signals = [
    {
      label: "Visual Assessment",
      value: prediction.visualContribution,
      color: "#2D7A4F",
      icon: Eye,
      description: "Camera image — ripeness, colour, defects",
    },
    {
      label: "Gas / VOC Response",
      value: prediction.sensorContribution,
      color: "#1565C0",
      icon: Wind,
      description: "Volatile compound activity vs. baseline",
    },
    {
      label: "Trend Analysis",
      value: prediction.trendContribution,
      color: "#7B1FA2",
      icon: TrendingUp,
      description: "How signals are changing over time",
    },
  ];

  return (
    <div className="space-y-4">
      {/* Dominant signals */}
      {prediction.dominantSignals.length > 0 && (
        <div className="rounded-xl border border-[#D8EDD8] bg-[#F8FCF8] p-3">
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[#7A9A7A]">Signals NAVYA detected</p>
          <div className="space-y-1.5">
            {prediction.dominantSignals.map((s, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="mt-0.5 text-sm" style={{ color: riskColor }}>•</span>
                <span className="text-sm text-[#4A6A4A]">{s}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Contribution bars */}
      <div className="space-y-4">
        <p className="text-xs font-bold uppercase tracking-wide text-[#7A9A7A]">What drove this assessment?</p>
        {signals.map((s) => (
          <SignalBar key={s.label} {...s} />
        ))}
      </div>

      {/* Combined indicator */}
      <div className="rounded-xl border-2 p-3 flex items-center gap-3"
        style={{ borderColor: `${riskColor}40`, backgroundColor: `${riskColor}08` }}>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xl"
          style={{ backgroundColor: `${riskColor}18` }}>
          🧠
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-wide" style={{ color: riskColor }}>AI Confidence</p>
          <p className="text-lg font-black" style={{ color: riskColor }}>{Math.round(prediction.confidence * 100)}%</p>
        </div>
        <div className="flex-1 text-xs text-[#4A6A4A] leading-5">
          Based on {signals.length} signal streams fused by the multimodal deterioration model.
        </div>
      </div>
    </div>
  );
}
