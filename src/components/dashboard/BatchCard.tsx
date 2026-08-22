"use client";
import Link from "next/link";
import { ResponsiveContainer, AreaChart, Area } from "recharts";
import { Clock } from "lucide-react";
import { scoreColor, timeAgo, getProduceEmoji } from "@/lib/utils";
import type { BatchWithData, DeteriorationDataPoint } from "@/lib/types";

const C = { border: "rgba(187,247,208,0.65)", text1: "#14532D", text2: "#166534", text3: "#4B7A5E" };

const STATUS = {
  active:    { color: "#16A34A", bg: "#F0FDF4", border: "#BBF7D0", label: "Active"    },
  completed: { color: "#6B7280", bg: "#F9FAFB", border: "#E5E7EB", label: "Completed" },
  discarded: { color: "#DC2626", bg: "#FEF2F2", border: "#FECACA", label: "Discarded" },
};

const RISK_LABEL: Record<string, string> = {
  LOW: "Stable", MEDIUM: "Monitor", HIGH: "Action Required", VERY_HIGH: "Action Required",
};
const RISK_CLR: Record<string, { color: string; bg: string; border: string }> = {
  LOW:       { color: "#16A34A", bg: "#F0FDF4", border: "#BBF7D0" },
  MEDIUM:    { color: "#D97706", bg: "#FFFBEB", border: "#FDE68A" },
  HIGH:      { color: "#DC2626", bg: "#FEF2F2", border: "#FECACA" },
  VERY_HIGH: { color: "#DC2626", bg: "#FEF2F2", border: "#FECACA" },
};

interface Props { batch: BatchWithData; trajectory?: DeteriorationDataPoint[]; }

export function BatchCard({ batch, trajectory }: Props) {
  const latest   = batch.latestPrediction;
  const risk     = latest?.riskLevel ?? "LOW";
  const lastTraj = trajectory?.[trajectory.length - 1];
  const condScore= lastTraj ? Math.max(0, 100 - lastTraj.riskScore) : 72;
  const color    = scoreColor(condScore);
  const sparkData= trajectory?.map(d => ({ v: Math.max(0, 100 - d.riskScore) })) ?? [];
  const emoji    = getProduceEmoji(batch.cropType);
  const st       = STATUS[batch.status] ?? STATUS.active;
  const rc       = RISK_CLR[risk];

  return (
    <Link href={`/batches/${batch.id}`} style={{ textDecoration: "none", display: "block" }}>
      <div style={{
        background: "rgba(255,255,255,0.68)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        border: `1px solid ${C.border}`, borderRadius: 12,
        padding: 22, transition: "border-color 0.15s, box-shadow 0.15s",
        cursor: "pointer",
        boxShadow: "0 4px 20px rgba(34,197,94,0.06)",
      }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(34,197,94,0.5)";
          (e.currentTarget as HTMLDivElement).style.boxShadow = "0 8px 28px rgba(34,197,94,0.14)";
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLDivElement).style.borderColor = C.border;
          (e.currentTarget as HTMLDivElement).style.boxShadow = "0 4px 20px rgba(34,197,94,0.06)";
        }}
      >
        {/* Top row */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 30 }}>{emoji}</span>
            <div>
              <div style={{ fontSize: 15, fontWeight: 600, color: C.text1 }}>{batch.cropType}</div>
              {batch.variety && <div style={{ fontSize: 12, color: C.text3, marginTop: 1 }}>{batch.variety}</div>}
            </div>
          </div>
          <span style={{
            padding: "3px 10px", borderRadius: 999, fontSize: 11, fontWeight: 600,
            color: st.color, backgroundColor: st.bg, border: `1px solid ${st.border}`,
          }}>
            {st.label}
          </span>
        </div>

        {/* Batch ID */}
        <div style={{ fontSize: 11, color: C.text3, fontFamily: "'JetBrains Mono', monospace", marginBottom: 16 }}>
          {batch.batchId}
        </div>

        {/* Score + Risk */}
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 10, color: C.text3, textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 600, marginBottom: 4 }}>
              Condition
            </div>
            <div style={{ fontSize: 38, fontWeight: 700, lineHeight: 1, color, fontFamily: "'JetBrains Mono', monospace" }}>
              {condScore}
              <span style={{ fontSize: 14, color: C.text3, fontWeight: 400 }}>/100</span>
            </div>
          </div>
          {latest && (
            <span style={{
              padding: "4px 12px", borderRadius: 999, fontSize: 11, fontWeight: 600,
              color: rc.color, backgroundColor: rc.bg, border: `1px solid ${rc.border}`,
            }}>
              {RISK_LABEL[risk]}
            </span>
          )}
        </div>

        {/* Sparkline */}
        {sparkData.length > 1 && (
          <div style={{ marginBottom: 14 }}>
            <ResponsiveContainer width="100%" height={44}>
              <AreaChart data={sparkData} margin={{ top: 4, right: 0, left: 0, bottom: 4 }}>
                <defs>
                  <linearGradient id={`spark-${batch.id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"   stopColor={color} stopOpacity={0.15} />
                    <stop offset="100%" stopColor={color} stopOpacity={0}    />
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="v" stroke={color} strokeWidth={1.5}
                  fill={`url(#spark-${batch.id})`} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Footer */}
        <div style={{ borderTop: `1px solid rgba(209,250,229,0.6)`, paddingTop: 12, display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: C.text3 }}>
          <Clock style={{ width: 11, height: 11 }} />
          {timeAgo(batch.updatedAt)}
          <span style={{ marginLeft: "auto", color: "#22C55E", fontWeight: 600 }}>View →</span>
        </div>
      </div>
    </Link>
  );
}
