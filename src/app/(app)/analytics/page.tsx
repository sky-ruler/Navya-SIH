"use client";
import { useState, useEffect } from "react";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, ReferenceLine,
} from "recharts";
import { useNavyaStore } from "@/store/navya-store";
import { RISK_LABEL, scoreColor } from "@/lib/utils";

const C = {
  bg: "#F5EFE4", card: "#FFFFFF", border: "#E2DAD0", borderL: "#EDE7DB",
  green: "#1B3A2D", greenBg: "#EAF0EC",
  text1: "#1B3A2D", text2: "#4A5E50", text3: "#8A9A8E",
};

type Metric = "conditionScore" | "temperature" | "humidity" | "vocChange";

const METRIC_CONFIG: Record<Metric, { label: string; color: string; unit: string; threshold?: number; thresholdLabel?: string }> = {
  conditionScore: { label: "Condition Score",  color: C.green, unit: "",    threshold: 45, thresholdLabel: "Action Zone" },
  temperature:    { label: "Temperature (°C)", color: "#D97706", unit: "°C", threshold: 25, thresholdLabel: "Elevated" },
  humidity:       { label: "Humidity (%RH)",   color: "#2563EB", unit: "%",  threshold: 75, thresholdLabel: "High Humidity" },
  vocChange:      { label: "VOC Change (%)",   color: "#7C3AED", unit: "%",  threshold: 20, thresholdLabel: "Significant Rise" },
};

const BATCH_COLORS = ["#DC2626", "#D97706", "#1B3A2D", "#2563EB", "#7C3AED"];

export default function AnalyticsPage() {
  const { batches, loading, fetchBatches } = useNavyaStore();
  const [selectedBatch, setSelectedBatch] = useState<string>("all");
  const [batchDetails, setBatchDetails] = useState<Record<string, any>>({});

  useEffect(() => {
    fetchBatches();
  }, [fetchBatches]);

  // Fetch full details for each batch (for sensor data)
  useEffect(() => {
    if (batches.length === 0) return;
    batches.forEach((b) => {
      if (!batchDetails[b.id]) {
        fetch(`/api/batches/${b.id}`)
          .then(r => r.json())
          .then(d => setBatchDetails(prev => ({ ...prev, [b.id]: d.batch })))
          .catch(() => null);
      }
    });
  }, [batches]);

  const batchesToShow = selectedBatch === "all"
    ? batches
    : batches.filter((b) => b.id === selectedBatch);

  function getChartData(metric: Metric) {
    const dayMap = new Map<string, Record<string, any>>();

    for (const batch of batchesToShow) {
      const detail = batchDetails[batch.id];
      if (!detail) continue;
      const startMs = new Date(detail.harvestDate).getTime();

      for (const r of detail.sensorReadings ?? []) {
        const day = `D${Math.floor((new Date(r.timestamp).getTime() - startMs) / 86_400_000)}`;
        if (!dayMap.has(day)) dayMap.set(day, { day });
        const entry = dayMap.get(day)!;
        if (metric === "temperature")    entry[batch.batchId] = Number(r.temperature.toFixed(1));
        else if (metric === "humidity")  entry[batch.batchId] = Number(r.humidity.toFixed(1));
        else if (metric === "vocChange") entry[batch.batchId] = Number((r.vocChange ?? 0).toFixed(1));
      }

      for (const p of detail.aiPredictions ?? []) {
        if (metric !== "conditionScore") continue;
        const ia = (detail.imageAssessments ?? []).find((img: any) =>
          Math.abs(new Date(img.timestamp).getTime() - new Date(p.timestamp).getTime()) < 6 * 3600_000
        );
        const score = ia ? Math.round(ia.visualQualityScore) : 50;
        const day = `D${Math.floor((new Date(p.timestamp).getTime() - startMs) / 86_400_000)}`;
        if (!dayMap.has(day)) dayMap.set(day, { day });
        dayMap.get(day)![batch.batchId] = score;
      }
    }

    return Array.from(dayMap.entries()).sort((a, b) => a[0].localeCompare(b[0])).map(([, v]) => v);
  }

  return (
    <div style={{ padding: "28px 32px", background: C.bg, minHeight: "100vh", fontFamily: "Inter, sans-serif" }}>

      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: C.text1 }}>Trend Analysis</h1>
          <p style={{ fontSize: 13, color: C.text3, marginTop: 4 }}>Compare metrics across batches over time</p>
        </div>
        <select
          value={selectedBatch}
          onChange={(e) => setSelectedBatch(e.target.value)}
          style={{ padding: "8px 14px", borderRadius: 8, border: `1px solid ${C.border}`, background: C.card, color: C.text1, fontSize: 13, outline: "none", cursor: "pointer" }}
        >
          <option value="all">All Batches</option>
          {batches.map((b) => (
            <option key={b.id} value={b.id}>{b.batchId} · {b.cropType}</option>
          ))}
        </select>
      </div>

      {loading && <div style={{ textAlign: "center", color: C.text3, padding: 40 }}>Loading...</div>}

      {/* Batch legend */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 24 }}>
        {batchesToShow.map((b, i) => (
          <div key={b.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 14px", borderRadius: 999, background: C.card, border: `1px solid ${C.border}`, fontSize: 12 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: BATCH_COLORS[i % BATCH_COLORS.length] }} />
            <span style={{ fontWeight: 600, color: C.text1, fontFamily: "monospace" }}>{b.batchId}</span>
            <span style={{ color: C.text3 }}>· {b.cropType}</span>
          </div>
        ))}
      </div>

      {/* 4 Charts */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
        {(Object.keys(METRIC_CONFIG) as Metric[]).map((metric) => {
          const cfg = METRIC_CONFIG[metric];
          const data = getChartData(metric);
          return (
            <div key={metric} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 24 }}>
              <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: C.text3, marginBottom: 16 }}>{cfg.label}</div>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={C.borderL} vertical={false} />
                  <XAxis dataKey="day" tick={{ fill: C.text3, fontSize: 10 }} tickLine={false} />
                  <YAxis tick={{ fill: C.text3, fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}${cfg.unit}`} />
                  {cfg.threshold && <ReferenceLine y={cfg.threshold} stroke={cfg.color} strokeDasharray="4 4" opacity={0.4} label={{ value: cfg.thresholdLabel, fill: C.text3, fontSize: 9 }} />}
                  <Tooltip contentStyle={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 12 }} formatter={(v: unknown) => [`${v}${cfg.unit}`, ""]} />
                  {batchesToShow.map((b, i) => (
                    <Line key={b.id} type="monotone" dataKey={b.batchId} stroke={BATCH_COLORS[i % BATCH_COLORS.length]} strokeWidth={2} dot={false} activeDot={{ r: 4 }} connectNulls />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          );
        })}
      </div>

      {/* Summary table */}
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 24 }}>
        <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: C.text3, marginBottom: 16 }}>Batch Summary</div>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#FAFBFA" }}>
              {["Batch", "Crop", "Days", "Risk Level", "VOC Peak", "Temp Peak"].map(h => (
                <th key={h} style={{ padding: "8px 12px", textAlign: "left", fontSize: 10, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: C.text3, borderBottom: `1px solid ${C.border}` }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {batches.map((b) => {
              const detail = batchDetails[b.id];
              const readings = detail?.sensorReadings ?? [];
              const maxTemp = readings.length ? Math.max(...readings.map((r: any) => r.temperature)) : 0;
              const maxVoc  = readings.length ? Math.max(...readings.map((r: any) => r.vocChange ?? 0)) : 0;
              return (
                <tr key={b.id} style={{ borderBottom: `1px solid ${C.borderL}` }}>
                  <td style={{ padding: "10px 12px", fontWeight: 700, color: C.green, fontFamily: "monospace" }}>{b.batchId}</td>
                  <td style={{ padding: "10px 12px", color: C.text1 }}>{b.cropType}</td>
                  <td style={{ padding: "10px 12px", color: C.text3, fontFamily: "monospace" }}>{b.daysMonitored ?? 0}</td>
                  <td style={{ padding: "10px 12px" }}>
                    <span style={{ fontSize: 11, fontWeight: 600, color: b.latestRisk === "LOW" ? "#16A34A" : b.latestRisk === "MEDIUM" ? "#D97706" : "#DC2626" }}>
                      {b.latestRisk ?? "--"}
                    </span>
                  </td>
                  <td style={{ padding: "10px 12px", fontWeight: 600, fontFamily: "monospace", color: maxVoc > 25 ? "#DC2626" : maxVoc > 10 ? "#D97706" : "#16A34A" }}>+{maxVoc.toFixed(1)}%</td>
                  <td style={{ padding: "10px 12px", fontWeight: 600, fontFamily: "monospace", color: maxTemp > 25 ? "#DC2626" : "#16A34A" }}>{maxTemp.toFixed(1)}°C</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
