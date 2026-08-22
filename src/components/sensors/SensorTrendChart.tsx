"use client";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine,
} from "recharts";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import type { SensorReading } from "@/lib/types";
import { formatDate } from "@/lib/utils";

interface SensorTrendChartProps {
  readings: SensorReading[];
  metric: "temperature" | "humidity" | "vocChange";
  label: string;
  unit: string;
  color: string;
  baseline?: number;
  height?: number;
}

function getTrend(readings: SensorReading[], metric: keyof SensorReading): "rising" | "falling" | "stable" {
  if (readings.length < 2) return "stable";
  const vals = readings.slice(-4).map((r) => r[metric] as number);
  const delta = ((vals[vals.length - 1] - vals[0]) / Math.abs(vals[0] || 1)) * 100;
  if (delta > 3) return "rising";
  if (delta < -3) return "falling";
  return "stable";
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload as SensorReading;
  return (
    <div className="rounded-xl border border-[#D8EDD8] bg-white p-3 text-xs shadow-lg">
      <p className="mb-1.5 font-semibold text-[#1A2E1A]">{formatDate(d.timestamp)}</p>
      {payload.map((p: { name: string; value: number; color: string }, i: number) => (
        <p key={i} className="font-medium" style={{ color: p.color }}>
          {p.name}: {typeof p.value === "number" ? p.value.toFixed(1) : p.value}
        </p>
      ))}
      {d.isOfflineSync && <p className="mt-1 text-[#D4720A]">⟳ Synced from offline storage</p>}
    </div>
  );
}

export function SensorTrendChart({ readings, metric, label, unit, color, baseline, height = 150 }: SensorTrendChartProps) {
  const data = readings.map((r) => ({
    ...r,
    displayVal: r[metric] as number,
    time: new Date(r.timestamp).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
  }));

  const trend = getTrend(readings, metric as keyof SensorReading);
  const latest = data[data.length - 1]?.displayVal ?? 0;
  const TrendIcon = trend === "rising" ? TrendingUp : trend === "falling" ? TrendingDown : Minus;
  const trendColor = trend === "rising"
    ? (metric === "temperature" || metric === "vocChange" ? "#C62828" : "#D4720A")
    : trend === "falling" ? "#2D7A4F" : "#7A9A7A";

  return (
    <div>
      <div className="mb-3 flex items-end justify-between">
        <div>
          <span className="text-3xl font-bold text-[#1A2E1A]">{latest.toFixed(1)}</span>
          <span className="ml-1 text-base font-medium text-[#7A9A7A]">{unit}</span>
        </div>
        <span className="flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold"
          style={{ color: trendColor, backgroundColor: `${trendColor}12` }}>
          <TrendIcon className="h-3.5 w-3.5" />
          {trend === "rising" ? "Rising" : trend === "falling" ? "Falling" : "Stable"}
        </span>
      </div>
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={data} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
          <defs>
            <linearGradient id={`grad-${metric}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor={color} stopOpacity={0.20} />
              <stop offset="95%" stopColor={color} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E8F0E8" vertical={false} />
          <XAxis dataKey="time" tick={{ fill: "#7A9A7A", fontSize: 10 }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
          <YAxis tick={{ fill: "#7A9A7A", fontSize: 10 }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          {baseline !== undefined && (
            <ReferenceLine y={baseline} stroke="#B8D8B8" strokeDasharray="4 4"
              label={{ value: "Baseline", position: "insideTopRight", fill: "#7A9A7A", fontSize: 9 }} />
          )}
          <Area type="monotone" dataKey="displayVal" name={label} stroke={color} strokeWidth={2.5}
            fill={`url(#grad-${metric})`}
            dot={(props) => {
              const r = props.payload as SensorReading;
              return <circle key={props.key} cx={props.cx} cy={props.cy} r={r.isOfflineSync ? 4 : 3}
                fill={r.isOfflineSync ? "#D4720A" : color} stroke="white" strokeWidth={1.5} />;
            }}
            activeDot={{ r: 5, stroke: "white", strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
