"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useNavyaStore } from "@/store/navya-store";
import { scoreColor, timeAgo, getProduceEmoji } from "@/lib/utils";
import { Plus, ArrowRight } from "lucide-react";

const C = {
  bg: "#F5EFE4", card: "#FFFFFF", border: "#E2DAD0", borderL: "#EDE7DB",
  green: "#1B3A2D", greenBg: "#EAF0EC",
  text1: "#1B3A2D", text2: "#4A5E50", text3: "#8A9A8E",
};

const RISK_CLR: Record<string, { color: string; bg: string; border: string; label: string }> = {
  LOW:       { color: "#16A34A", bg: "#F0FDF4", border: "#BBF7D0", label: "Stable"          },
  MEDIUM:    { color: "#D97706", bg: "#FFFBEB", border: "#FDE68A", label: "Monitor"         },
  HIGH:      { color: "#DC2626", bg: "#FEF2F2", border: "#FECACA", label: "Action Required" },
  VERY_HIGH: { color: "#DC2626", bg: "#FEF2F2", border: "#FECACA", label: "Action Required" },
};

type Filter = "all" | "active" | "completed";

export default function BatchesPage() {
  const { batches, loading, fetchBatches } = useNavyaStore();
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => { fetchBatches(); }, [fetchBatches]);

  const filtered = batches.filter(b => filter === "all" || b.status === filter);

  return (
    <div style={{ padding: "32px 36px", maxWidth: 1100, margin: "0 auto", fontFamily: "Inter, sans-serif" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: C.text1, marginBottom: 4 }}>Batches</h1>
          <p style={{ fontSize: 13, color: C.text3 }}>
            {loading ? "Loading..." : `${batches.length} batches · ${batches.filter(b => b.status === "active").length} active`}
          </p>
        </div>
        <Link href="/batches/new" style={{ display: "flex", alignItems: "center", gap: 6, padding: "9px 18px", borderRadius: 8, backgroundColor: C.green, color: "#FFF", fontSize: 13, fontWeight: 600, textDecoration: "none" }}>
          <Plus style={{ width: 14, height: 14 }} /> New Batch
        </Link>
      </div>

      <div style={{ display: "flex", gap: 6, marginBottom: 24 }}>
        {(["all", "active", "completed"] as Filter[]).map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: "6px 16px", borderRadius: 999, fontSize: 13, fontWeight: 500, cursor: "pointer",
            border: `1px solid ${filter === f ? C.green : C.border}`,
            backgroundColor: filter === f ? C.greenBg : C.card,
            color: filter === f ? C.green : C.text3,
            textTransform: "capitalize",
          }}>
            {f === "all" ? `All (${batches.length})` : f === "active" ? `Active (${batches.filter(b => b.status === "active").length})` : `Completed (${batches.filter(b => b.status === "completed").length})`}
          </button>
        ))}
      </div>

      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, overflow: "hidden" }}>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 80px", padding: "12px 20px", borderBottom: `1px solid ${C.borderL}`, backgroundColor: "#FAFBFA" }}>
          {["Batch", "Condition", "Risk", "Days", "Last Updated", ""].map(h => (
            <div key={h} style={{ fontSize: 11, fontWeight: 600, color: C.text3, textTransform: "uppercase", letterSpacing: "0.07em" }}>{h}</div>
          ))}
        </div>

        {loading && (
          <div style={{ padding: 40, textAlign: "center", color: C.text3, fontSize: 14 }}>Loading batches...</div>
        )}

        {!loading && filtered.map((batch, idx) => {
          const latestRisk = batch.latestRisk ?? "LOW";
          const rc = RISK_CLR[latestRisk] ?? RISK_CLR.LOW;
          const emoji = getProduceEmoji(batch.cropType);
          // Derive a condition score from risk level if not directly available
          const scoreMap: Record<string, number> = { LOW: 85, MEDIUM: 65, HIGH: 40, VERY_HIGH: 20 };
          const score = scoreMap[latestRisk] ?? 72;
          const color = scoreColor(score);

          return (
            <div key={batch.id}
              style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 80px", padding: "16px 20px", alignItems: "center", borderBottom: idx < filtered.length - 1 ? `1px solid ${C.borderL}` : "none" }}
              onMouseEnter={e => (e.currentTarget as HTMLDivElement).style.backgroundColor = "#FAFBFA"}
              onMouseLeave={e => (e.currentTarget as HTMLDivElement).style.backgroundColor = "transparent"}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 22 }}>{emoji}</span>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: C.text1 }}>{batch.cropType}{batch.variety ? ` · ${batch.variety}` : ""}</div>
                  <div style={{ fontSize: 11, color: C.text3, fontFamily: "monospace", marginTop: 1 }}>{batch.batchId}</div>
                </div>
              </div>
              <div style={{ fontSize: 20, fontWeight: 700, color, fontFamily: "monospace" }}>
                {score}<span style={{ fontSize: 11, color: C.text3, fontWeight: 400 }}>/100</span>
              </div>
              <div>
                <span style={{ padding: "3px 10px", borderRadius: 999, fontSize: 11, fontWeight: 600, color: rc.color, backgroundColor: rc.bg, border: `1px solid ${rc.border}` }}>{rc.label}</span>
              </div>
              <div style={{ fontSize: 13, color: C.text2 }}>Day {batch.daysMonitored ?? 0}</div>
              <div style={{ fontSize: 12, color: C.text3 }}>{timeAgo(batch.updatedAt)}</div>
              <Link href={`/batches/${batch.id}`} style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 600, color: C.green, textDecoration: "none" }}>
                View <ArrowRight style={{ width: 12, height: 12 }} />
              </Link>
            </div>
          );
        })}

        {!loading && filtered.length === 0 && (
          <div style={{ padding: 40, textAlign: "center", color: C.text3, fontSize: 14 }}>No batches found.</div>
        )}
      </div>
    </div>
  );
}
