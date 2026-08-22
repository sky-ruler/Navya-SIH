"use client";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ShieldCheck, Printer, Camera, Scale, AlertTriangle, Calendar } from "lucide-react";
import { CheckCircle2 } from "lucide-react";

const C = {
  bg: "#F5EFE4", card: "#FFFFFF", border: "#E2DAD0", borderSubtle: "#EDE7DB",
  green: "#1B3A2D", greenLight: "#EAF0EC",
  text1: "#1B3A2D", text2: "#4A5E50", text3: "#8A9A8E",
  orange: "#D97706", orangeBg: "#FEF9F0",
  good: "#16A34A", goodBg: "#F0FDF4",
};

function SVal({ v }: { v: string }) {
  const good = ["Good","Optimal","Minimal","Consistent"].includes(v);
  const warn = v === "Early" || v.includes("High");
  return <span style={{ fontSize: 13, fontWeight: 600, color: good ? C.good : warn ? C.orange : C.text2 }}>{v}</span>;
}

export default function PassportPage() {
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
    return <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Inter, sans-serif", color: C.text3 }}>Loading...</div>;
  }

  if (!batch) {
    return <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Inter, sans-serif", color: "#DC2626" }}>Batch not found.</div>;
  }

  const pred = batch.latestPrediction;
  const latestImg = (batch.imageAssessments ?? []).slice(-1)[0];
  const score = latestImg ? Math.round(latestImg.visualQualityScore) : 82;
  const spoilageRisk = Math.round(100 - score);
  const isGood = pred?.riskLevel === "LOW" || pred?.riskLevel === "MEDIUM";
  const shelfLife = Math.max(1, 7 - (batch.daysMonitored ?? 3));

  const HISTORY = (batch.imageAssessments ?? []).map((ia: any, i: number) => ({
    label: i === (batch.imageAssessments.length - 1)
      ? `Today (Day ${batch.daysMonitored ?? 0})`
      : i === (batch.imageAssessments.length - 2)
        ? "Yesterday"
        : `Day ${i + 1}`,
    quality: ia.visualQualityScore >= 85 ? "Excellent" : ia.visualQualityScore >= 70 ? "Good" : ia.visualQualityScore >= 50 ? "Fair" : "Poor",
  }));

  const JOURNEY = [
    { label: "Origin Farm",       sub: "Sunnyvale Acres, Nashik",  date: new Date(batch.startedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }), done: true },
    { label: "Harvested",         sub: "",                          date: new Date(batch.startedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) + " · 06:00 AM", done: true },
    { label: "Quality Monitored", sub: "Last Assessment by NAVYA", date: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) + " · 02:00 PM", done: true },
    { label: "Distributed",       sub: "",                          date: "In Transit", done: false, active: true },
    { label: "Buyer Arrival",     sub: "",                          date: "Pending",    done: false },
  ];

  return (
    <div style={{ minHeight: "100vh", background: C.bg, padding: "32px", fontFamily: "Inter, sans-serif" }}>
      <div style={{ maxWidth: 760, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: C.text1, marginBottom: 4 }}>Produce Quality Passport</h1>
          <p style={{ fontSize: 13, color: C.text3, marginBottom: 12 }}>Verified by Navya Agricultural Intelligence</p>
          <div style={{ display: "flex", justifyContent: "center", gap: 8 }}>
            <span style={{ background: C.bg, border: `1px solid ${C.border}`, borderRadius: 999, padding: "4px 12px", fontSize: 12, color: C.text2 }}>Batch ID: {batch.batchId} · {batch.cropType}</span>
          </div>
          <div style={{ marginTop: 8, display: "flex", justifyContent: "center" }}>
            <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 600, color: isGood ? C.good : C.orange }}>
              <div style={{ width: 7, height: 7, borderRadius: "50%", background: isGood ? C.good : C.orange }} />
              {isGood ? "Good Quality" : "Needs Attention"}
            </span>
          </div>
        </div>

        {/* Print button */}
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 20 }} className="no-print">
          <button onClick={() => window.print()} style={{ display: "flex", alignItems: "center", gap: 6, background: C.card, border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 16px", fontSize: 13, color: C.text2, cursor: "pointer" }}>
            <Printer size={14} /> Print Passport
          </button>
        </div>

        {/* Quality Summary */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: C.text1, marginBottom: 12 }}>Quality Summary</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 12 }}>
            {[
              { icon: Scale,         label: "CONDITION SCORE",  val: `${score}/100` },
              { icon: ShieldCheck,   label: "OVERALL QUALITY",  val: isGood ? "Good" : "Fair" },
              { icon: AlertTriangle, label: "SPOILAGE RISK",    val: `${spoilageRisk}%` },
              { icon: Calendar,      label: "EST. SHELF LIFE",  val: `${shelfLife} Days` },
            ].map(({ icon: Icon, label, val }) => (
              <div key={label} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, padding: "16px", textAlign: "center" }}>
                <Icon size={18} color={C.text3} style={{ margin: "0 auto 8px" }} />
                <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: C.text3, marginBottom: 6 }}>{label}</div>
                <div style={{ fontSize: 18, fontWeight: 700, color: C.text1 }}>{val}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Latest Assessment */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: C.text1, marginBottom: 12 }}>Latest Assessment</div>
          <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, overflow: "hidden", display: "flex" }}>
            <div style={{ width: 200, height: 160, background: "linear-gradient(135deg, #E8D5C4, #C4A882)", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, position: "relative" }}>
              🍅
              <div style={{ position: "absolute", bottom: 8, left: 8, background: "rgba(0,0,0,0.4)", borderRadius: 4, padding: "2px 8px", display: "flex", alignItems: "center", gap: 4 }}>
                <Camera size={10} color="#fff" />
                <span style={{ fontSize: 10, color: "#fff" }}>
                  {latestImg ? new Date(latestImg.timestamp).toLocaleString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "No image"}
                </span>
              </div>
            </div>
            <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 1fr", padding: "8px 0" }}>
              {[
                ["Appearance", latestImg?.defectScore < 0.1 ? "Good" : "Fair"],
                ["Ripeness", latestImg?.ripenessStage ?? "--"],
                ["Defects", latestImg?.defectScore < 0.1 ? "Minimal" : "Moderate"],
                ["Size Uniformity", "Consistent"],
              ].map(([label, val], i) => (
                <div key={label} style={{ padding: "12px 20px", borderRight: i%2===0 ? `1px solid ${C.borderSubtle}` : "none", borderBottom: i<2 ? `1px solid ${C.borderSubtle}` : "none", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 13, color: C.text3 }}>{label}</span>
                  <SVal v={val} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* History + Journey */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>

          {/* Quality History */}
          <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: C.text1, marginBottom: 14 }}>Quality History</div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              {[...HISTORY].reverse().map((h, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 0", borderBottom: i < HISTORY.length - 1 ? `1px solid ${C.borderSubtle}` : "none" }}>
                  <span style={{ fontSize: 13, color: C.text2 }}>{h.label}</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: C.good }}>{h.quality}</span>
                </div>
              ))}
              {HISTORY.length === 0 && <div style={{ fontSize: 13, color: C.text3, textAlign: "center", padding: 16 }}>No assessments yet.</div>}
            </div>
          </div>

          {/* Traceability Journey */}
          <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: C.text1, marginBottom: 14 }}>Traceability Journey</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
              {JOURNEY.map((j, i) => (
                <div key={i} style={{ display: "flex", gap: 12, position: "relative" }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 2 }}>
                    <div style={{ width: 20, height: 20, borderRadius: "50%", background: j.done ? C.green : C.bg, border: `2px solid ${j.done ? C.green : C.border}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      {j.done && <CheckCircle2 size={11} color="#FFFFFF" />}
                    </div>
                    {i < JOURNEY.length - 1 && <div style={{ width: 1, flex: 1, background: C.borderSubtle, minHeight: 20, marginTop: 2, marginBottom: 2 }} />}
                  </div>
                  <div style={{ flex: 1, paddingBottom: 14 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: j.done ? C.text1 : C.text3 }}>{j.label}</div>
                        {j.sub && <div style={{ fontSize: 11, color: C.text3 }}>{j.sub}</div>}
                      </div>
                      <span style={{ fontSize: 11, color: C.text3, whiteSpace: "nowrap", marginLeft: 8 }}>{j.date}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
