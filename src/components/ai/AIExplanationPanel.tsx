"use client";
import { Brain, Eye, Wind, Thermometer, TrendingUp, CheckCircle2 } from "lucide-react";
import type { AIPrediction } from "@/lib/types";
import { RISK_COLOR, RISK_LABEL, RISK_EMOJI, STAGE_LABEL } from "@/lib/utils";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";

function pickIcon(signal: string) {
  const s = signal.toLowerCase();
  if (s.includes("visual") || s.includes("ripen") || s.includes("shrivel") || s.includes("colour") || s.includes("bruise"))
    return Eye;
  if (s.includes("voc") || s.includes("gas") || s.includes("baseline") || s.includes("volatile"))
    return Wind;
  if (s.includes("temp") || s.includes("°c"))
    return Thermometer;
  if (s.includes("trend") || s.includes("rate") || s.includes("accelerat") || s.includes("rapid"))
    return TrendingUp;
  return CheckCircle2;
}

export function AIExplanationPanel({ prediction }: { prediction: AIPrediction }) {
  const color = RISK_COLOR[prediction.riskLevel];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F3E5F5]">
            <Brain className="h-4 w-4 text-[#7B1FA2]" />
          </div>
          <CardTitle>Why NAVYA flagged this batch</CardTitle>
        </div>
        <span className="rounded-full px-2.5 py-1 text-xs font-bold"
          style={{ color, backgroundColor: `${color}18`, border: `1.5px solid ${color}40` }}>
          {Math.round(prediction.confidence * 100)}% confident
        </span>
      </CardHeader>

      {/* Stage */}
      <div className="mb-4 rounded-xl bg-[#F4FAF4] border border-[#D8EDD8] px-4 py-3">
        <p className="text-[10px] font-bold uppercase tracking-wider text-[#7A9A7A]">Deterioration Stage</p>
        <p className="mt-0.5 text-base font-bold text-[#1A2E1A]">{STAGE_LABEL[prediction.deteriorationStage]}</p>
        <p className="text-sm font-semibold mt-0.5" style={{ color }}>
          {RISK_EMOJI[prediction.riskLevel]} {RISK_LABEL[prediction.riskLevel]}
        </p>
      </div>

      {/* Signals */}
      <div className="mb-4">
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#7A9A7A]">Signals detected</p>
        <div className="space-y-2">
          {prediction.dominantSignals.map((signal, i) => {
            const Icon = pickIcon(signal);
            return (
              <div key={i} className="flex items-start gap-2.5 rounded-lg bg-[#F4FAF4] px-3 py-2">
                <Icon className="mt-0.5 h-4 w-4 shrink-0" style={{ color }} />
                <span className="text-sm text-[#4A6A4A] font-medium">{signal}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Explanation */}
      <div className="rounded-xl border border-[#D8EDD8] bg-[#F8FCF8] px-4 py-3 text-sm text-[#4A6A4A] leading-6">
        {prediction.explanation}
      </div>
    </Card>
  );
}
