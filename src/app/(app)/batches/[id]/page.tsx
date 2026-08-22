"use client";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ShieldCheck, Scale, Calendar, Wifi } from "lucide-react";

const C = {
  bg: "#F5EFE4", card: "#FFFFFF", border: "#E2DAD0", borderSubtle: "#EDE7DB",
  green: "#1B3A2D", greenLight: "#EAF0EC",
  text1: "#1B3A2D", text2: "#4A5E50", text3: "#8A9A8E",
  orange: "#D97706", orangeBg: "#FEF3C7",
  red: "#DC2626", good: "#16A34A",
};

function ScoreRing({ score }: { score: number }) {
  const r = 54, circ = 2 * Math.PI * r, pct = score / 100;
  return (
    <svg width={140} height={140} viewBox="0 0 140 140">
      <circle cx={70} cy={70} r={r} fill="none" stroke="#EDE7DB" strokeWidth={10} />
      <circle cx={70} cy={70} r={r} fill="none" stroke={C.green} strokeWidth={10}
        strokeDasharray={`${pct * circ} ${circ}`} strokeLinecap="round" transform="rotate(-90 70 70)" />
      <text x={70} y={66} textAnchor="middle" fill={C.text1} fontSize={30} fontWeight={700} fontFamily="Inter">{score}</text>
      <text x={70} y={82} textAnchor="middle" fill={C.text3} fontSize={12} fontFamily="Inter">/100</text>
    </svg>
  );
}

function SLabel({ val }: { val: string }) {
  const good = ["Good","Normal","Low","Minimal","Optimal","Consistent"].includes(val);
  const warn = ["Early","Above optimal range","Monitor"].some(w => val.includes(w));
  return <span style={{ fontSize: 13, fontWeight: 600, color: good ? C.good : warn ? C.orange : C.red }}>{val}</span>;
}

export default function BatchDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [batch, setBatch] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/batches/${id}`)
      .then(r => r.json())
      .then(d => setBatch(d.batch))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Inter, sans-serif", color: C.text3, fontSize: 16 }}>Loading batch data...</div>;
  }

  if (!batch) {
    return <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Inter, sans-serif", color: C.red, fontSize: 16 }}>Batch not found.</div>;
  }

  const pred = batch.latestPrediction;
  const sens = batch.sensorReadings?.slice(-1)[0] ?? null;
  const img  = batch.imageAssessments?.slice(-1)[0] ?? null;
  const score = img ? Math.round(img.visualQualityScore) : 82;
  const spoilageRisk = Math.round(100 - score);
  const isGood = pred?.riskLevel === "LOW" || pred?.riskLevel === "MEDIUM";
  const shelfLife = Math.max(1, 7 - (batch.daysMonitored ?? 3));

  const tempStatus = (sens?.temperature ?? 0) > 25 ? "Above optimal range (<25°C)" : "Normal";
  const tempColor  = (sens?.temperature ?? 0) > 25 ? C.orange : C.good;

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: "Inter, sans-serif" }}>

      {/* Header */}
      <div style={{ background: C.card, borderBottom: `1px solid ${C.border}`, padding: "16px 32px", display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 6 }}>
            <h1 style={{ fontSize: 28, fontWeight: 700, color: C.text1 }}>{batch.cropType}{batch.variety ? ` · ${batch.variety}` : ""}</h1>
            <span style={{ background: C.bg, border: `1px solid ${C.border}`, borderRadius: 6, padding: "3px 10px", fontSize: 12, fontWeight: 500, color: C.text2 }}>Batch ID: {batch.batchId}</span>
          </div>
          <div style={{ display: "flex", gap: 20 }}>
            <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 13, color: C.text3 }}><Scale size={12} /> Quantity: {batch.quantityKg} kg</span>
            <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 13, color: C.text3 }}><Calendar size={12} /> Harvested: {new Date(batch.startedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Link href={`/batches/${id}/story`} style={{ fontSize: 14, color: C.text2, textDecoration: "none", display: "flex", alignItems: "center", gap: 4 }}>View Detailed Analysis <ArrowRight size={14} /></Link>
          <div style={{ display: "flex", alignItems: "center", gap: 8, border: `1.5px solid ${C.border}`, borderRadius: 999, padding: "7px 16px" }}>
            <ShieldCheck size={14} color={isGood ? C.good : C.orange} />
            <span style={{ fontSize: 13, fontWeight: 700, color: C.text1 }}>{isGood ? "GOOD QUALITY" : "NEEDS ATTENTION"}</span>
          </div>
        </div>
      </div>

      <div style={{ padding: "24px 32px", display: "flex", flexDirection: "column", gap: 20 }}>

        {/* Row 1 */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1.6fr", gap: 20 }}>
          {/* Condition Score */}
          <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 24 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20 }}>
              <Wifi size={14} color={C.text3} />
              <span style={{ fontSize: 14, fontWeight: 600, color: C.text1 }}>NAVYA Condition Score</span>
            </div>
            <div style={{ display: "flex", justifyContent: "center", marginBottom: 20 }}><ScoreRing score={score} /></div>
            <div style={{ display: "flex", justifyContent: "space-around", paddingTop: 16, borderTop: `1px solid ${C.borderSubtle}` }}>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 11, color: C.text3, marginBottom: 4 }}>Spoilage Risk</div>
                <div style={{ fontSize: 18, fontWeight: 700, color: C.orange }}>{spoilageRisk}%</div>
              </div>
              <div style={{ width: 1, background: C.borderSubtle }} />
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 11, color: C.text3, marginBottom: 4 }}>Shelf Life</div>
                <div style={{ fontSize: 18, fontWeight: 700, color: C.text1 }}>{shelfLife} Days</div>
              </div>
            </div>
          </div>

          {/* Environmental */}
          <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 24 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20 }}>
              <Wifi size={14} color={C.text3} />
              <span style={{ fontSize: 14, fontWeight: 600, color: C.text1 }}>Environmental Monitoring</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr" }}>
              {[
                { label: "Temperature", value: `${sens?.temperature?.toFixed(1) ?? "--"}°C`,         color: tempColor,  status: tempStatus },
                { label: "VOC/Gas",     value: `${Math.round(sens?.vocRaw ?? 0)} ppm`,               color: C.good,     status: `↑${Math.round(sens?.vocChange ?? 0)}% from baseline` },
                { label: "Humidity",    value: `${Math.round(sens?.humidity ?? 0)}%`,                 color: C.good,     status: "Normal" },
              ].map((item, i) => (
                <div key={item.label} style={{ padding: "0 20px", borderRight: i < 2 ? `1px solid ${C.borderSubtle}` : "none" }}>
                  <div style={{ fontSize: 12, color: C.text3, marginBottom: 8, marginTop: 10 }}>{item.label}</div>
                  <div style={{ fontSize: 26, fontWeight: 700, color: item.color, marginBottom: 8 }}>{item.value}</div>
                  <div style={{ fontSize: 11, color: item.color, lineHeight: 1.5 }}>{item.status}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Row 2 */}
        <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 20 }}>
          {/* Visual Assessment */}
          <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 24 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: C.text1, marginBottom: 16 }}>👁 Visual Assessment Deep Dive</div>
            <div style={{ display: "flex", gap: 20 }}>
              <div style={{ width: 160, height: 120, borderRadius: 8, background: "linear-gradient(135deg, #E8D5C4, #C4A882)", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, position: "relative" }}>
                🍅
                <div style={{ position: "absolute", bottom: 6, left: 6, background: "rgba(0,0,0,0.45)", borderRadius: 4, padding: "2px 6px" }}>
                  <span style={{ fontSize: 10, color: "#FFFFFF" }}>📷 Latest Produce Image</span>
                </div>
              </div>
              <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 1fr" }}>
                {[
                  ["Appearance", img?.defectScore < 0.1 ? "Good" : "Fair"],
                  ["Ripeness", img?.ripenessStage ?? "--"],
                  ["Colour Score", img ? `${Math.round(img.colorScore * 100)}%` : "--"],
                  ["Visible Defects", img?.defectScore < 0.1 ? "Low" : img?.defectScore < 0.3 ? "Moderate" : "High"],
                  ["Bruising", img?.bruisingScore < 0.1 ? "Minimal" : "Present"],
                  ["Shriveling", img?.shrivelingScore < 0.1 ? "Low" : "Present"],
                ].map(([label, val], i) => (
                  <div key={label} style={{ padding: "8px 10px", borderRight: i%2===0 ? `1px solid ${C.borderSubtle}` : "none", borderBottom: i<4 ? `1px solid ${C.borderSubtle}` : "none", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 12, color: C.text3 }}>{label}</span>
                    <SLabel val={val} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* What NAVYA is seeing */}
          <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: C.text1 }}>🤖 What NAVYA is seeing</div>
              {pred && <span style={{ background: C.greenLight, color: C.green, fontSize: 11, fontWeight: 600, padding: "3px 8px", borderRadius: 4 }}>Confidence: {Math.round(pred.confidence * 100)}%</span>}
            </div>
            <p style={{ fontSize: 13, color: C.text2, lineHeight: 1.75, marginBottom: 16 }}>
              {pred?.explanation ?? "Monitoring in progress. No AI prediction available yet."}
            </p>
            {pred?.dominantSignals?.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
                {pred.dominantSignals.map((s: string) => (
                  <span key={s} style={{ fontSize: 11, background: C.bg, border: `1px solid ${C.border}`, borderRadius: 999, padding: "2px 10px", color: C.text2 }}>{s}</span>
                ))}
              </div>
            )}
            <div style={{ background: C.greenLight, borderRadius: 8, padding: "10px 14px", display: "flex", alignItems: "center", gap: 10 }}>
              <ShieldCheck size={15} color={C.green} />
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: C.text1 }}>Storage Environment</div>
                <div style={{ fontSize: 12, color: C.text3 }}>Status: {isGood ? "Favourable" : "Review needed"}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Row 3 — AI Assessment */}
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 24, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, color: C.text1, marginBottom: 12 }}>🤖 AI Assessment</div>
            <p style={{ fontSize: 14, color: C.text2, lineHeight: 1.7, fontStyle: "italic" }}>
              &quot;{pred ? pred.explanation : "No AI assessment available yet. Connect the ESP32 device and send a sensor reading to trigger an assessment."}&quot;
            </p>
          </div>
          <div style={{ borderLeft: `1px solid ${C.borderSubtle}`, paddingLeft: 24, display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: C.text3, marginBottom: 10 }}>ACTION RECOMMENDATION</div>
            <p style={{ fontSize: 15, fontWeight: 600, color: C.orange, lineHeight: 1.5 }}>
              {pred?.recommendation ?? `Monitor this batch. Schedule next assessment in 24 hours.`}
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
