"use client";
import Link from "next/link";
import { useState } from "react";
import { useNavyaStore } from "@/store/navya-store";
import { RISK_LABEL, timeAgo, getProduceEmoji } from "@/lib/utils";
import { Bell, CheckCircle, ArrowRight } from "lucide-react";

const C = {
  bg: "rgba(240,253,244,0.4)", card: "rgba(255,255,255,0.68)", border: "rgba(187,247,208,0.65)", borderL: "rgba(209,250,229,0.55)",
  green: "#22C55E", greenBg: "rgba(220,252,231,0.55)", greenDeep: "#16A34A",
  text1: "#14532D", text2: "#166534", text3: "#4B7A5E",
};

const RISK_CLR: Record<string, { color: string; bg: string; border: string }> = {
  LOW:       { color: "#16A34A", bg: "#F0FDF4", border: "#BBF7D0" },
  MEDIUM:    { color: "#D97706", bg: "#FFFBEB", border: "#FDE68A" },
  HIGH:      { color: "#DC2626", bg: "#FEF2F2", border: "#FECACA" },
  VERY_HIGH: { color: "#DC2626", bg: "#FEF2F2", border: "#FECACA" },
};

interface Alert {
  id: string;
  batchId: string;
  batchDbId: string;
  cropType: string;
  riskLevel: "LOW" | "MEDIUM" | "HIGH" | "VERY_HIGH";
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export default function AlertsPage() {
  const { batches } = useNavyaStore();
  const [readIds, setReadIds] = useState<Set<string>>(new Set());

  const alerts: Alert[] = batches
    .filter((b) => b.latestPrediction?.riskLevel !== "LOW")
    .flatMap((b, bi) => {
      const preds = (b.aiPredictions || []).filter((p) => p.riskLevel !== "LOW");
      return preds.map((pred, pi) => ({
        id: `${b.id}-${pi}`,
        batchId: b.batchId,
        batchDbId: b.id,
        cropType: b.cropType,
        riskLevel: pred.riskLevel,
        title: pred.riskLevel === "HIGH" || pred.riskLevel === "VERY_HIGH"
          ? `${b.cropType} needs immediate attention`
          : `${b.cropType} requires monitoring`,
        message: pred.explanation,
        timestamp: pred.timestamp,
        read: readIds.has(`${b.id}-${pi}`),
      }));
    })
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const unread = alerts.filter((a) => !a.read).length;

  return (
    <div style={{ padding: "28px 32px", background: C.bg, minHeight: "100vh" }}>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 28 }}>
        <div>
          <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: C.text3, marginBottom: 4 }}>
            AI Insights
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: C.text1 }}>Alerts & Recommendations</h1>
          <p style={{ fontSize: 13, color: C.text3, marginTop: 4 }}>
            {unread > 0 ? `${unread} unread alert${unread !== 1 ? "s" : ""}` : "All caught up"}
          </p>
        </div>
        {unread > 0 && (
          <button
            onClick={() => setReadIds(new Set(alerts.map((a) => a.id)))}
            style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "8px 14px", borderRadius: 8,
              background: C.card, border: `1px solid ${C.border}`,
              fontSize: 13, fontWeight: 600, color: C.text2, cursor: "pointer",
            }}
          >
            <CheckCircle style={{ width: 14, height: 14 }} />
            Mark all read
          </button>
        )}
      </div>

      {/* Alerts list */}
      {alerts.length === 0 ? (
        <div style={{
          background: C.card, border: `1px solid ${C.border}`, borderRadius: 12,
          padding: "48px 24px", textAlign: "center",
        }}>
          <Bell style={{ width: 32, height: 32, color: C.text3, margin: "0 auto 12px" }} />
          <div style={{ fontSize: 15, fontWeight: 600, color: C.text1, marginBottom: 4 }}>No alerts</div>
          <div style={{ fontSize: 13, color: C.text3 }}>All your batches are in good condition.</div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {alerts.map((alert) => {
            const rc = RISK_CLR[alert.riskLevel];
            const emoji = getProduceEmoji(alert.cropType);
            const isRead = alert.read;
            return (
              <div key={alert.id} style={{
                background: C.card, border: `1px solid ${isRead ? C.border : rc.border}`,
                borderRadius: 12, padding: "18px 22px",
                opacity: isRead ? 0.7 : 1,
              }}>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 12, flex: 1 }}>
                    {!isRead && (
                      <div style={{ width: 7, height: 7, borderRadius: "50%", background: rc.color, marginTop: 6, flexShrink: 0 }} />
                    )}
                    <span style={{ fontSize: 22, flexShrink: 0 }}>{emoji}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                        <span style={{ fontSize: 14, fontWeight: 600, color: C.text1 }}>{alert.title}</span>
                        <span style={{
                          padding: "2px 8px", borderRadius: 999, fontSize: 10, fontWeight: 600,
                          color: rc.color, background: rc.bg, border: `1px solid ${rc.border}`,
                        }}>
                          {RISK_LABEL[alert.riskLevel]}
                        </span>
                      </div>
                      <div style={{ fontSize: 12, color: C.text3, fontFamily: "JetBrains Mono, monospace", marginBottom: 6 }}>
                        {alert.batchId}
                      </div>
                      <p style={{ fontSize: 13, color: C.text2, lineHeight: 1.6 }}>{alert.message}</p>
                      <div style={{ fontSize: 11, color: C.text3, marginTop: 6 }}>{timeAgo(alert.timestamp)}</div>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                    {!isRead && (
                      <button
                        onClick={() => setReadIds((prev) => new Set([...prev, alert.id]))}
                        style={{
                          padding: "6px 10px", borderRadius: 6, fontSize: 11, fontWeight: 600,
                          border: `1px solid ${C.border}`, background: C.bg, color: C.text3, cursor: "pointer",
                        }}
                      >
                        Dismiss
                      </button>
                    )}
                    <Link href={`/batches/${alert.batchDbId}`} style={{
                      display: "inline-flex", alignItems: "center", gap: 4,
                      padding: "6px 12px", borderRadius: 6, fontSize: 11, fontWeight: 600,
                      background: rc.bg, color: rc.color, border: `1px solid ${rc.border}`,
                      textDecoration: "none",
                    }}>
                      View <ArrowRight style={{ width: 11, height: 11 }} />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
