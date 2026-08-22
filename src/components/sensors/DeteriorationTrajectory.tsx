"use client";
import {
  ComposedChart, Line, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine, ReferenceArea,
  Dot,
} from "recharts";
import type { DeteriorationDataPoint, RiskLevel } from "@/lib/types";
import { RISK_COLOR, RISK_LABEL } from "@/lib/utils";

interface DeteriorationTrajectoryProps {
  data: DeteriorationDataPoint[];
  height?: number;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function TrajectoryTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload as DeteriorationDataPoint;
  return (
    <div className="rounded-lg border border-[#1E2E22] bg-[#0D1710] p-3 text-xs shadow-xl min-w-[180px]">
      <p className="mb-2 font-semibold text-[#E8F5E9]">{d.day}</p>
      <div className="space-y-1">
        <p className="flex justify-between gap-4">
          <span className="text-[#6B8F71]">Risk Score</span>
          <span className="font-bold" style={{ color: RISK_COLOR[d.riskLevel] }}>{d.riskScore}/100</span>
        </p>
        <p className="flex justify-between gap-4">
          <span className="text-[#6B8F71]">Level</span>
          <span style={{ color: RISK_COLOR[d.riskLevel] }}>{RISK_LABEL[d.riskLevel]}</span>
        </p>
        {d.vocChange !== undefined && (
          <p className="flex justify-between gap-4">
            <span className="text-[#6B8F71]">VOC Δ</span>
            <span className="text-[#E8F5E9]">+{d.vocChange.toFixed(1)}%</span>
          </p>
        )}
        {d.temperature !== undefined && (
          <p className="flex justify-between gap-4">
            <span className="text-[#6B8F71]">Temp</span>
            <span className="text-[#E8F5E9]">{d.temperature.toFixed(1)}°C</span>
          </p>
        )}
      </div>
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function TrajectoryDot(props: any) {
  const { cx, cy, payload } = props;
  const d = payload as DeteriorationDataPoint;
  const color = RISK_COLOR[d.riskLevel as RiskLevel];
  return (
    <g key={`dot-${d.day}`}>
      <circle cx={cx} cy={cy} r={6} fill={color} stroke="#0A0E0B" strokeWidth={2} />
      <circle cx={cx} cy={cy} r={10} fill="none" stroke={color} strokeWidth={1} opacity={0.4} />
    </g>
  );
}

export function DeteriorationTrajectory({ data, height = 260 }: DeteriorationTrajectoryProps) {
  const maxScore = Math.max(...data.map((d) => d.riskScore), 100);

  return (
    <div>
      <div className="mb-2 flex items-center gap-4 text-[10px] text-[#6B8F71]">
        {(["LOW", "MEDIUM", "HIGH", "VERY_HIGH"] as RiskLevel[]).map((r) => (
          <span key={r} className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-sm" style={{ backgroundColor: RISK_COLOR[r], opacity: 0.5 }} />
            {RISK_LABEL[r]}
          </span>
        ))}
      </div>
      <ResponsiveContainer width="100%" height={height}>
        <ComposedChart data={data} margin={{ top: 8, right: 16, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="trajectoryGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FF4444" stopOpacity={0.15} />
              <stop offset="100%" stopColor="#2ECC71" stopOpacity={0.05} />
            </linearGradient>
          </defs>

          {/* Risk zone backgrounds */}
          <ReferenceArea y1={0} y2={25} fill="#2ECC71" fillOpacity={0.04} />
          <ReferenceArea y1={25} y2={50} fill="#F5A623" fillOpacity={0.04} />
          <ReferenceArea y1={50} y2={75} fill="#FF7B00" fillOpacity={0.04} />
          <ReferenceArea y1={75} y2={maxScore} fill="#FF4444" fillOpacity={0.04} />

          <CartesianGrid strokeDasharray="3 3" stroke="#1E2E22" vertical={false} />
          <XAxis
            dataKey="day"
            tick={{ fill: "#6B8F71", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fill: "#6B8F71", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            ticks={[0, 25, 50, 75, 100]}
          />
          <Tooltip content={<TrajectoryTooltip />} />

          {/* Zone threshold lines */}
          <ReferenceLine y={25} stroke="#2ECC71" strokeDasharray="4 3" strokeOpacity={0.4} />
          <ReferenceLine y={50} stroke="#F5A623" strokeDasharray="4 3" strokeOpacity={0.4} />
          <ReferenceLine y={75} stroke="#FF7B00" strokeDasharray="4 3" strokeOpacity={0.4} />

          <Area
            type="monotone"
            dataKey="riskScore"
            fill="url(#trajectoryGrad)"
            stroke="none"
          />
          <Line
            type="monotone"
            dataKey="riskScore"
            stroke="#E8F5E9"
            strokeWidth={2.5}
            dot={<TrajectoryDot />}
            activeDot={{ r: 7 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
