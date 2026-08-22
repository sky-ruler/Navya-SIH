"use client";
import { useState, useRef, useCallback } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import type { DeteriorationDataPoint } from "@/lib/types";
import { RISK_COLOR, RISK_LABEL, RISK_EMOJI, STAGE_LABEL, scoreColor } from "@/lib/utils";
import { Thermometer, Droplets, Wind, TrendingUp } from "lucide-react";

interface Props {
  data: DeteriorationDataPoint[];
  title?: string;
  subtitle?: string;
}

function conditionScore(riskScore: number): number {
  // riskScore is "risk" (higher = worse), invert to condition (higher = better)
  return Math.max(0, Math.min(100, 100 - riskScore));
}

function nodeColor(riskLevel: string): string {
  return RISK_COLOR[riskLevel as keyof typeof RISK_COLOR] ?? "#7F8C8D";
}

// Custom dot rendered via recharts CustomDot mechanism
function CustomDot(props: {
  cx?: number;
  cy?: number;
  index?: number;
  payload?: DeteriorationDataPoint;
  isLatest?: boolean;
  isSelected?: boolean;
  onClick?: (index: number) => void;
}) {
  const { cx = 0, cy = 0, index = 0, payload, isLatest, isSelected, onClick } = props;
  if (!payload || cx === null || cy === null) return null;

  const color = nodeColor(payload.riskLevel);
  const r = isLatest ? 10 : 8;

  return (
    <g onClick={() => onClick?.(index)} style={{ cursor: "pointer" }}>
      {/* Outer glow ring */}
      <circle
        cx={cx}
        cy={cy}
        r={r + 6}
        fill={color}
        opacity={isSelected ? 0.18 : 0.07}
      />
      {/* Pulse ring for latest */}
      {isLatest && (
        <circle
          cx={cx}
          cy={cy}
          r={r + 3}
          fill="none"
          stroke={color}
          strokeWidth={1.5}
          opacity={0.4}
          style={{ animation: "pulse-node 2s ease-in-out infinite" }}
        />
      )}
      {/* Main dot */}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill={color}
        stroke={isSelected ? "#ECF0F1" : "#0B1A12"}
        strokeWidth={2}
      />
      {/* Inner highlight */}
      <circle cx={cx - r * 0.25} cy={cy - r * 0.25} r={r * 0.25} fill="white" opacity={0.3} />
    </g>
  );
}

// Custom tooltip
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomTooltip({ active, payload }: { active?: boolean; payload?: any[] }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload as DeteriorationDataPoint;
  const color = nodeColor(d.riskLevel);
  const cScore = conditionScore(d.riskScore);

  return (
    <div
      className="rounded-2xl border p-4 shadow-2xl"
      style={{
        backgroundColor: "#112418",
        border: `1px solid ${color}40`,
        minWidth: 200,
        boxShadow: `0 0 0 1px ${color}20, 0 8px 32px rgba(0,0,0,0.5)`,
      }}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold text-[#4A6741] uppercase tracking-wider">{d.day}</span>
        <span
          className="rounded-full px-2 py-0.5 text-[10px] font-bold"
          style={{ backgroundColor: `${color}20`, color, border: `1px solid ${color}40` }}
        >
          {RISK_EMOJI[d.riskLevel as keyof typeof RISK_EMOJI]} {RISK_LABEL[d.riskLevel as keyof typeof RISK_LABEL]}
        </span>
      </div>
      <div className="flex items-baseline gap-1 mb-1">
        <span className="text-3xl font-bold" style={{ color, fontFamily: "'JetBrains Mono', monospace" }}>
          {cScore}
        </span>
        <span className="text-xs text-[#4A6741]">/ 100</span>
      </div>
      <div className="text-[10px] text-[#4A6741] mb-3">{STAGE_LABEL[d.stage as keyof typeof STAGE_LABEL]}</div>
      <div className="space-y-1 border-t border-[#1E3A28] pt-2">
        {d.temperature != null && (
          <div className="flex items-center gap-2 text-xs text-[#7F8C8D]">
            <Thermometer className="h-3 w-3 text-[#F39C12]" />
            <span style={{ fontFamily: "'JetBrains Mono', monospace" }}>{d.temperature}°C</span>
          </div>
        )}
        {d.humidity != null && (
          <div className="flex items-center gap-2 text-xs text-[#7F8C8D]">
            <Droplets className="h-3 w-3 text-[#3498DB]" />
            <span style={{ fontFamily: "'JetBrains Mono', monospace" }}>{d.humidity}%</span>
          </div>
        )}
        {d.vocChange != null && (
          <div className="flex items-center gap-2 text-xs text-[#7F8C8D]">
            <Wind className="h-3 w-3 text-[#9B59B6]" />
            <span style={{ fontFamily: "'JetBrains Mono', monospace" }}>VOC +{d.vocChange.toFixed(1)}%</span>
          </div>
        )}
      </div>
    </div>
  );
}

export function DeteriorationTrajectory({ data, title, subtitle }: Props) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const chartData = data.map((d) => ({
    ...d,
    conditionScore: conditionScore(d.riskScore),
  }));

  const selectedPoint = selectedIndex !== null ? data[selectedIndex] : null;

  // Compute gradient stops based on risk levels
  const gradientStops = data.map((d, i) => ({
    offset: `${(i / Math.max(data.length - 1, 1)) * 100}%`,
    color: nodeColor(d.riskLevel),
  }));

  return (
    <div className="rounded-2xl border border-[#1E3A28] bg-[#112418] overflow-hidden">
      {/* Header */}
      {(title || subtitle) && (
        <div className="px-6 pt-6 pb-4 border-b border-[#1E3A28]">
          {title && (
            <h3 className="text-sm font-bold text-[#4A6741] uppercase tracking-widest mb-1">{title}</h3>
          )}
          {subtitle && (
            <p className="text-base font-semibold text-[#ECF0F1]">{subtitle}</p>
          )}
        </div>
      )}

      {/* Chart */}
      <div className="px-4 pt-6 pb-2">
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={chartData} margin={{ top: 20, right: 24, left: 0, bottom: 0 }}>
            <defs>
              {/* Gradient for area fill */}
              <linearGradient id="traj-area-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#27AE60" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#E74C3C" stopOpacity={0.03} />
              </linearGradient>
              {/* Gradient for line stroke */}
              <linearGradient id="traj-line-grad" x1="0" y1="0" x2="1" y2="0">
                {gradientStops.map((s, i) => (
                  <stop key={i} offset={s.offset} stopColor={s.color} />
                ))}
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="#1E3A28" vertical={false} />

            <XAxis
              dataKey="day"
              tick={{ fill: "#4A6741", fontSize: 11, fontFamily: "'JetBrains Mono', monospace" }}
              axisLine={{ stroke: "#1E3A28" }}
              tickLine={false}
            />

            <YAxis
              domain={[0, 100]}
              tick={{ fill: "#4A6741", fontSize: 10, fontFamily: "'JetBrains Mono', monospace" }}
              axisLine={false}
              tickLine={false}
              tickCount={6}
              tickFormatter={(v) => `${v}`}
            />

            {/* Risk zone bands */}
            <defs>
              <pattern id="zone-danger" patternUnits="userSpaceOnUse" width="4" height="4">
                <path d="M-1,1 l2,-2 M0,4 l4,-4 M3,5 l2,-2" stroke="#E74C3C" strokeWidth={0.5} opacity={0.15} />
              </pattern>
            </defs>

            <Tooltip content={<CustomTooltip />} />

            {/* Area fill */}
            <Area
              type="monotone"
              dataKey="conditionScore"
              stroke="url(#traj-line-grad)"
              strokeWidth={3}
              fill="url(#traj-area-grad)"
              dot={(dotProps) => {
                const idx = dotProps.index;
                const isLatest = idx === data.length - 1;
                const isSelected = idx === selectedIndex;
                return (
                  <CustomDot
                    key={idx}
                    {...dotProps}
                    isLatest={isLatest}
                    isSelected={isSelected}
                    onClick={setSelectedIndex}
                  />
                );
              }}
              activeDot={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Legend / score strip */}
      <div className="flex items-center justify-between px-6 pb-4 pt-1">
        <div className="flex items-center gap-4 text-xs text-[#4A6741]">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#27AE60]" />
            <span>Fresh (70-100)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#F39C12]" />
            <span>Monitor (45-69)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#E74C3C]" />
            <span>Action (0-44)</span>
          </div>
        </div>
        <div className="text-[10px] text-[#4A6741]">Click a node for details</div>
      </div>

      {/* Detail panel — expands when a node is clicked */}
      {selectedPoint && (
        <div
          className="mx-6 mb-6 rounded-xl border p-5 animate-fade-up"
          style={{
            borderColor: `${nodeColor(selectedPoint.riskLevel)}40`,
            backgroundColor: "#0B1A12",
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: nodeColor(selectedPoint.riskLevel) }}
              />
              <span className="text-sm font-bold text-[#ECF0F1]">{selectedPoint.day} Assessment</span>
            </div>
            <button
              onClick={() => setSelectedIndex(null)}
              className="text-xs text-[#4A6741] hover:text-[#ECF0F1] transition-colors px-2 py-1 rounded-lg hover:bg-[#1E3A28]"
            >
              close ×
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <div className="text-[10px] text-[#4A6741] uppercase tracking-wider mb-1">Condition Score</div>
              <div
                className="text-2xl font-bold"
                style={{
                  color: nodeColor(selectedPoint.riskLevel),
                  fontFamily: "'JetBrains Mono', monospace",
                }}
              >
                {conditionScore(selectedPoint.riskScore)}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-[#4A6741] uppercase tracking-wider mb-1">Risk Level</div>
              <div
                className="text-sm font-bold"
                style={{ color: nodeColor(selectedPoint.riskLevel) }}
              >
                {RISK_EMOJI[selectedPoint.riskLevel as keyof typeof RISK_EMOJI]}{" "}
                {RISK_LABEL[selectedPoint.riskLevel as keyof typeof RISK_LABEL]}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-[#4A6741] uppercase tracking-wider mb-1">Stage</div>
              <div className="text-sm font-semibold text-[#ECF0F1]">
                {STAGE_LABEL[selectedPoint.stage as keyof typeof STAGE_LABEL]}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-[#4A6741] uppercase tracking-wider mb-1">VOC Change</div>
              <div
                className="text-sm font-semibold"
                style={{
                  color: (selectedPoint.vocChange ?? 0) > 20 ? "#E74C3C" : "#F39C12",
                  fontFamily: "'JetBrains Mono', monospace",
                }}
              >
                +{(selectedPoint.vocChange ?? 0).toFixed(1)}%
              </div>
            </div>
          </div>

          {selectedPoint.temperature != null && (
            <div className="mt-4 flex items-center gap-6 border-t border-[#1E3A28] pt-4">
              <div className="flex items-center gap-2 text-sm">
                <Thermometer className="h-4 w-4 text-[#F39C12]" />
                <span className="text-[#7F8C8D]">Temp:</span>
                <span
                  className="text-[#ECF0F1] font-semibold"
                  style={{ fontFamily: "'JetBrains Mono', monospace" }}
                >
                  {selectedPoint.temperature}°C
                </span>
              </div>
              {selectedPoint.humidity != null && (
                <div className="flex items-center gap-2 text-sm">
                  <Droplets className="h-4 w-4 text-[#3498DB]" />
                  <span className="text-[#7F8C8D]">Humidity:</span>
                  <span
                    className="text-[#ECF0F1] font-semibold"
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                  >
                    {selectedPoint.humidity}%
                  </span>
                </div>
              )}
              <div className="flex items-center gap-2 text-sm">
                <TrendingUp className="h-4 w-4 text-[#9B59B6]" />
                <span className="text-[#7F8C8D]">Trend:</span>
                <span className="text-[#ECF0F1] font-semibold">
                  {selectedIndex !== null && selectedIndex > 0
                    ? conditionScore(data[selectedIndex].riskScore) < conditionScore(data[selectedIndex - 1].riskScore)
                      ? "Declining ↓"
                      : "Stable →"
                    : "Baseline"}
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
