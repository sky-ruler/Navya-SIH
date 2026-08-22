"use client";
import { RISK_COLOR, RISK_LABEL, RISK_EMOJI } from "@/lib/utils";
import type { RiskLevel } from "@/lib/types";

interface ConditionScoreProps {
  score: number; // 0–100, higher = healthier
  risk: RiskLevel;
}

export function ConditionScore({ score, risk }: ConditionScoreProps) {
  const color = RISK_COLOR[risk];
  const radius = 54;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (score / 100) * circ;

  const arcBg = "#E8F0E8";
  const arcColor = color;

  return (
    <div className="flex flex-col items-center justify-center py-2">
      <div className="relative flex items-center justify-center">
        <svg width="148" height="148" viewBox="0 0 148 148">
          {/* Track */}
          <circle cx="74" cy="74" r={radius} fill="none" stroke={arcBg} strokeWidth="10" />
          {/* Progress */}
          <circle
            cx="74" cy="74" r={radius} fill="none"
            stroke={arcColor} strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            transform="rotate(-90 74 74)"
            style={{ transition: "stroke-dashoffset 1s ease-out" }}
          />
          {/* Score text */}
          <text x="74" y="68" textAnchor="middle" dominantBaseline="middle"
            style={{ fontSize: 30, fontWeight: 800, fill: color, fontFamily: "Inter, sans-serif" }}>
            {score}
          </text>
          <text x="74" y="90" textAnchor="middle" dominantBaseline="middle"
            style={{ fontSize: 11, fontWeight: 500, fill: "#7A9A7A", fontFamily: "Inter, sans-serif" }}>
            out of 100
          </text>
        </svg>
      </div>

      <div className="mt-2 text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#7A9A7A]">Condition Score</p>
        <div className="mt-1.5 flex items-center justify-center gap-2">
          <span className="text-lg">{RISK_EMOJI[risk]}</span>
          <span className="text-lg font-bold" style={{ color }}>{RISK_LABEL[risk]}</span>
        </div>
      </div>

      {/* Score scale */}
      <div className="mt-3 w-full max-w-[160px]">
        <div className="h-2 rounded-full overflow-hidden" style={{ background: "linear-gradient(to right, #B71C1C, #D4720A, #2D7A4F)" }}>
          <div className="relative h-full">
            <div
              className="absolute top-1/2 -translate-y-1/2 h-3.5 w-3.5 rounded-full border-2 border-white shadow-md transition-all"
              style={{ left: `calc(${score}% - 7px)`, backgroundColor: color }}
            />
          </div>
        </div>
        <div className="mt-1 flex justify-between text-[9px] font-medium text-[#7A9A7A]">
          <span>Poor</span><span>Fair</span><span>Good</span>
        </div>
      </div>
    </div>
  );
}
