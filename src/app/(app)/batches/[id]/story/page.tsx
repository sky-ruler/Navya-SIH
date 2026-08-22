"use client";
import { useParams } from "next/navigation";
import { useState, useEffect } from "react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { ArrowLeftRight } from "lucide-react";

const C = {
  bg: "#F5EFE4", card: "#FFFFFF", border: "#E2DAD0", borderSubtle: "#EDE7DB",
  green: "#1B3A2D", greenLight: "#EAF0EC",
  text1: "#1B3A2D", text2: "#4A5E50", text3: "#8A9A8E",
  orange: "#D97706", orangeBg: "#FEF9F0",
};

const SENSOR_TABS = ["Temperature", "Humidity", "VOC / Gas"] as const;

export default function StoryPage() {
  const { id } = useParams<{ id: string }>();
  const [batch, setBatch] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<typeof SENSOR_TABS[number]>("Temperature");

  useEffect(() => {
    fetch(`/api/batches/${id}`)
      .then(r => r.json())
      .then(d => setBatch(d.batch))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Inter, sans-serif", color: C.text3 }}>Loading...</div>;
  }

  if (!batch) {
    return <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Inter, sans-serif", color: "#DC2626" }}>Batch not found.</div>;
  }

  const startMs = new Date(batch.startedAt).getTime();

  // Build chart data from sensor readings
  const sensorChartData = (batch.sensorReadings ?? []).map((r: any) => ({
    day: `Day ${Math.floor((new Date(r.timestamp).getTime() - startMs) / 86_400_000)}`,
    temp: r.temperature,
    humidity: r.humidity,
    voc: r.vocChange ?? 0,
  }));

  // Build trajectory data from aiPredictions
  const trajectoryData = (batch.trajectory ?? []).map((t: any) => ({
    day: `Day ${t.day}`,
    actual: t.actual ? Math.round(100 - t.riskScore) : null,
    projected: !t.actual ? Math.round(100 - t.riskScore) : null,
  }));

  const sensorKey = tab === "Temperature" ? "temp" : tab === "Humidity" ? "humidity" : "voc";
  const sensorColor = tab === "Temperature" ? "#D97706" : tab === "Humidity" ? "#2D7DD2" : "#6B7280";

  // Journey steps (5 steps based on days monitored)
  const days = batch.daysMonitored ?? 0;
  const steps = [
    { label: "Harvested", day: 0 },
    { label: "Day 1",     day: 1 },
    { label: "Day 2",     day: 2 },
    { label: "Day 3",     day: 3 },
    { label: "Day 4",     day: 4 },
  ];

  return (
    <div style={{ minHeight: "100vh", background: C.bg, padding: "24px 32px", fontFamily: "Inter, sans-serif" }}>

      {/* Batch Journey Timeline */}
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 24, marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <span style={{ fontSize: 15, fontWeight: 600, color: C.text1 }}>Batch Journey — {batch.batchId}</span>
          <span style={{ fontSize: 12, color: C.text3 }}>{batch.cropType} · {batch.variety}</span>
        </div>

        <div style={{ display: "flex", alignItems: "flex-start", position: "relative" }}>
          <div style={{ position: "absolute", top: 20, left: "5%", right: "5%", height: 1, background: C.borderSubtle, zIndex: 0 }} />
          {steps.map((step, i) => {
            const isCurrent = step.day === days;
            const isPast = step.day < days;
            const isFuture = step.day > days;
            const pred = (batch.aiPredictions ?? []).find((p: any) =>
              Math.floor((new Date(p.timestamp).getTime() - startMs) / 86_400_000) === step.day
            );
            const img = (batch.imageAssessments ?? []).find((ia: any) =>
              Math.floor((new Date(ia.timestamp).getTime() - startMs) / 86_400_000) === step.day
            );
            const condScore = img ? Math.round(img.visualQualityScore) : (isFuture ? "--" : 82);

            return (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", zIndex: 1 }}>
                <div style={{
                  width: 40, height: 40, borderRadius: "50%",
                  border: isFuture ? `1.5px dashed ${C.border}` : `1.5px solid ${isCurrent ? C.green : C.border}`,
                  background: isCurrent ? C.green : C.card,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 14, fontWeight: 700,
                  color: isCurrent ? "#FFFFFF" : isFuture ? C.text3 : C.text1,
                  marginBottom: 10,
                }}>{i + 1}</div>
                <div style={{ fontSize: 12, fontWeight: 600, color: isFuture ? C.text3 : C.text1, textAlign: "center", marginBottom: 4 }}>{step.label}</div>
                <div style={{ fontSize: 11, color: C.text3, textAlign: "center", marginBottom: 6 }}>Cond: {condScore}</div>
                <span style={{
                  fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 4,
                  background: isFuture ? C.bg : isCurrent ? C.orangeBg : C.greenLight,
                  color: isFuture ? C.text3 : isCurrent ? C.orange : C.green,
                }}>
                  {isFuture ? "Projected" : isCurrent ? pred?.riskLevel ?? "Monitor" : "Done"}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Row 2 — Deterioration + Sensor Trends */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>

        {/* Deterioration Trajectory */}
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: C.text1 }}>Deterioration Trajectory</span>
            <div style={{ display: "flex", gap: 16, fontSize: 12, color: C.text3 }}>
              <span>— Actual</span><span style={{ opacity: 0.5 }}>- - Projected</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={trajectoryData} margin={{ left: 0, right: 10, top: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EDE7DB" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: C.text3 }} />
              <YAxis tick={{ fontSize: 11, fill: C.text3 }} domain={[0, 100]} />
              <Tooltip contentStyle={{ borderRadius: 8, border: `1px solid ${C.border}`, fontSize: 12 }} />
              <Line type="monotone" dataKey="actual" stroke={C.green} strokeWidth={2.5} dot={{ r: 5, fill: C.green }} connectNulls={false} />
              <Line type="monotone" dataKey="projected" stroke={C.green} strokeWidth={2} strokeDasharray="5 5" dot={{ r: 4, fill: C.card, stroke: C.green }} connectNulls={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Sensor Trends */}
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 24 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: C.text1, marginBottom: 16 }}>Sensor Trends</div>
          <div style={{ display: "flex", gap: 0, borderBottom: `1px solid ${C.borderSubtle}`, marginBottom: 16 }}>
            {SENSOR_TABS.map((t) => (
              <button key={t} onClick={() => setTab(t)} style={{
                padding: "8px 16px", fontSize: 13, fontWeight: tab === t ? 600 : 400,
                color: tab === t ? C.text1 : C.text3,
                background: "none", border: "none", cursor: "pointer",
                borderBottom: tab === t ? `2px solid ${C.green}` : "2px solid transparent",
                marginBottom: -1,
              }}>{t}</button>
            ))}
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={sensorChartData} margin={{ left: 0, right: 10, top: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EDE7DB" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: C.text3 }} />
              <YAxis tick={{ fontSize: 11, fill: C.text3 }} />
              <Tooltip contentStyle={{ borderRadius: 8, border: `1px solid ${C.border}`, fontSize: 12 }} />
              <Line type="monotone" dataKey={sensorKey} stroke={sensorColor} strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 3 — AI Predictions History */}
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 24 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: C.text1, marginBottom: 16 }}>AI Prediction History</div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {["TIMESTAMP", "STAGE", "RISK", "CONFIDENCE", "RECOMMENDATION"].map(h => (
                <th key={h} style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase", color: C.text3, textAlign: "left", paddingBottom: 10, paddingRight: 12 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(batch.aiPredictions ?? []).slice().reverse().map((p: any) => (
              <tr key={p.id}>
                <td style={{ padding: "10px 0", fontSize: 12, color: C.text2, paddingRight: 12 }}>{new Date(p.timestamp).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</td>
                <td style={{ fontSize: 12, color: C.text2, paddingRight: 12 }}>{p.deteriorationStage.replace("stage_","S").replace(/_/g," ")}</td>
                <td style={{ paddingRight: 12 }}>
                  <span style={{
                    fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 4,
                    background: p.riskLevel === "LOW" ? "#F0FDF4" : p.riskLevel === "MEDIUM" ? "#FFFBEB" : "#FEF2F2",
                    color: p.riskLevel === "LOW" ? "#16A34A" : p.riskLevel === "MEDIUM" ? "#D97706" : "#DC2626",
                  }}>{p.riskLevel}</span>
                </td>
                <td style={{ fontSize: 12, color: C.text2, paddingRight: 12 }}>{Math.round(p.confidence * 100)}%</td>
                <td style={{ fontSize: 12, color: C.text2 }}>{p.recommendationCode}</td>
              </tr>
            ))}
            {(batch.aiPredictions ?? []).length === 0 && (
              <tr><td colSpan={5} style={{ padding: 20, textAlign: "center", color: C.text3, fontSize: 13 }}>No AI predictions yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
}
