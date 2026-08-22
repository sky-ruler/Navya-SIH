"use client";
import { ResponsiveContainer, AreaChart, Area } from "recharts";
import type { LucideIcon } from "lucide-react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

interface SensorCardProps {
  icon: LucideIcon;
  title: string;
  value: string;
  unit?: string;
  change?: number;
  changeLabel?: string;
  trend?: "up" | "down" | "stable";
  context?: string;
  contextColor?: "green" | "amber" | "red" | "muted";
  sparkData?: { v: number }[];
  sparkColor?: string;
  className?: string;
}

const contextColorMap = {
  green: "#27AE60",
  amber: "#F39C12",
  red:   "#E74C3C",
  muted: "#4A6741",
};

export function SensorCard({
  icon: Icon,
  title,
  value,
  unit,
  change,
  changeLabel,
  trend = "stable",
  context,
  contextColor = "muted",
  sparkData,
  sparkColor = "#2ECC71",
  className,
}: SensorCardProps) {
  const TrendIcon = trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : Minus;
  const trendColor = trend === "up" ? "#E74C3C" : trend === "down" ? "#27AE60" : "#7F8C8D";
  const ctxColor = contextColorMap[contextColor];

  return (
    <div
      className={cn(
        "rounded-2xl border border-[#1E3A28] bg-[#112418] p-5 hover:border-[#2ECC71]/30 transition-all duration-200",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#163020]">
            <Icon className="h-4 w-4 text-[#4A6741]" />
          </div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#4A6741]">{title}</span>
        </div>
        <div className="flex items-center gap-1" style={{ color: trendColor }}>
          <TrendIcon className="h-3.5 w-3.5" />
        </div>
      </div>

      {/* Main reading */}
      <div className="flex items-baseline gap-1.5 mb-1">
        <span
          className="text-3xl font-bold text-[#ECF0F1]"
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        >
          {value}
        </span>
        {unit && (
          <span className="text-sm text-[#4A6741]" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
            {unit}
          </span>
        )}
      </div>

      {/* Change from baseline */}
      {change !== undefined && (
        <div className="flex items-center gap-1.5 mb-3">
          <span
            className="text-xs font-semibold"
            style={{
              color: change > 0 ? "#E74C3C" : change < 0 ? "#27AE60" : "#7F8C8D",
              fontFamily: "'JetBrains Mono', monospace",
            }}
          >
            {change > 0 ? "+" : ""}{change.toFixed(1)}{changeLabel ? "" : "%"}
          </span>
          {changeLabel && (
            <span className="text-xs text-[#4A6741]">{changeLabel}</span>
          )}
        </div>
      )}

      {/* Sparkline */}
      {sparkData && sparkData.length > 1 && (
        <div className="mb-3 -mx-1">
          <ResponsiveContainer width="100%" height={48}>
            <AreaChart data={sparkData} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
              <defs>
                <linearGradient id={`spark-${title.replace(/\s/g, "")}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor={sparkColor} stopOpacity={0.2} />
                  <stop offset="95%" stopColor={sparkColor} stopOpacity={0}   />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="v"
                stroke={sparkColor}
                strokeWidth={1.5}
                fill={`url(#spark-${title.replace(/\s/g, "")})`}
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Context note */}
      {context && (
        <p className="text-xs leading-5" style={{ color: ctxColor }}>
          {context}
        </p>
      )}
    </div>
  );
}
