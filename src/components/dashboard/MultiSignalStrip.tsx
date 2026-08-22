"use client";
import { Eye, Wind, Thermometer, TrendingUp } from "lucide-react";
import { SignalChip } from "@/components/ui/SignalChip";
import type { BatchWithData } from "@/lib/types";

interface Props {
  batch: BatchWithData;
}

export function MultiSignalStrip({ batch }: Props) {
  const latest = batch.latestPrediction;
  const reading = batch.latestSensorReading;

  if (!latest || !reading) return null;

  const risk = latest.riskLevel;
  const vocChange = reading.vocChange ?? 0;
  const imgAssessment = batch.imageAssessments[batch.imageAssessments.length - 1];

  const visualStatus = imgAssessment
    ? imgAssessment.visualQualityScore >= 75
      ? "STABLE"
      : imgAssessment.visualQualityScore >= 50
      ? "MEDIUM"
      : "HIGH"
    : risk;

  const vocStatus = vocChange > 25 ? "HIGH" : vocChange > 10 ? "MEDIUM" : "STABLE";

  const envStatus =
    reading.temperature > 25
      ? "ELEVATED"
      : reading.temperature > 22
      ? "INCREASING"
      : "NORMAL";

  const trendStatus =
    risk === "VERY_HIGH" || risk === "HIGH" ? "ACCELERATING"
    : risk === "MEDIUM" ? "INCREASING"
    : "STABLE";

  return (
    <div className="rounded-2xl border border-[#1E3A28] bg-[#112418] px-5 py-4">
      <div className="mb-3 text-[10px] font-bold uppercase tracking-widest text-[#4A6741]">
        Signal Summary
      </div>
      <div className="flex flex-wrap gap-2">
        <SignalChip
          label="Visual"
          status={visualStatus as "STABLE" | "MEDIUM" | "HIGH"}
          icon={Eye}
          detail={imgAssessment ? `Q${imgAssessment.visualQualityScore}` : undefined}
        />
        <SignalChip
          label="VOC"
          status={vocStatus as "STABLE" | "MEDIUM" | "HIGH"}
          icon={Wind}
          detail={`+${vocChange.toFixed(0)}%`}
        />
        <SignalChip
          label="Environment"
          status={envStatus as "NORMAL" | "INCREASING" | "ELEVATED"}
          icon={Thermometer}
          detail={`${reading.temperature}°C`}
        />
        <SignalChip
          label="Trend"
          status={trendStatus as "STABLE" | "INCREASING" | "ACCELERATING"}
          icon={TrendingUp}
        />
      </div>
    </div>
  );
}
