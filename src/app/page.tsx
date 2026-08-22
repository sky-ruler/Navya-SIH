"use client";
import Link from "next/link";
import { Leaf } from "lucide-react";

const C = {
  bg: "#F5EFE4",
  card: "#FFFFFF",
  border: "#E2DAD0",
  green: "#1B3A2D",
  greenMid: "#2D5A40",
  text1: "#1B3A2D",
  text2: "#4A5E50",
  text3: "#8A9A8E",
};

const STEPS = [
  { num: 1, icon: "🌾", title: "Produce Intake",      desc: "Raw goods enter the facility for initial baseline assessment.",                                                                   bg: "#FFFFFF", dark: false },
  { num: 2, icon: "📷", title: "Sensor Fusion",       desc: "Cameras and environmental sensors capture detailed physical and atmospheric data.",                                               bg: "#F5EFE4", dark: false },
  { num: 3, icon: "✦",  title: "AI Analysis",         desc: "Machine learning models process vast data points to detect subtle anomalies.",                                                    bg: "#1B3A2D", dark: true  },
  { num: 4, icon: "📊", title: "Quality Assessment",  desc: "Comprehensive scoring based on size, color, blemish detection, and firmness estimates.",                                          bg: "#FFFFFF", dark: false },
  { num: 5, icon: "⚡", title: "Actionable Insight",  desc: "Predictive spoilage alerts and routing recommendations to minimize waste and maximize value.",                                    bg: "#FFFFFF", dark: false },
];

const FEATURES = [
  { icon: "📡", title: "Monitor", desc: "Continuously track environmental conditions including temperature, humidity, and ethylene gas levels in real-time to ensure optimal storage environments." },
  { icon: "🔬", title: "Analyze", desc: "Our AI seamlessly combines visual imagery with environmental sensor data, creating a holistic profile of produce health over time." },
  { icon: "✅", title: "Decide",  desc: "Accurately evaluate current quality and predict spoilage risk windows, empowering proactive decision-making for inventory management." },
];

export default function LandingPage() {
  return (
    <div style={{ background: C.bg, minHeight: "100vh", fontFamily: "Inter, sans-serif" }}>

      {/* Navbar */}
      <header style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 48px", height: 56,
        borderBottom: `1px solid ${C.border}`,
        background: C.bg,
        position: "sticky", top: 0, zIndex: 50,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M12 2C8 2 5 5 5 9c0 2.5 1.2 4.7 3 6.1V20a1 1 0 001 1h6a1 1 0 001-1v-4.9c1.8-1.4 3-3.6 3-6.1 0-4-3-7-7-7z" fill="#1B3A2D"/>
          </svg>
          <span style={{ fontSize: 16, fontWeight: 700, color: C.green }}>Navya</span>
        </div>
        <nav style={{ display: "flex", gap: 32 }}>
          {["Solutions", "Technology", "About"].map((l) => (
            <a key={l} href="#" style={{ fontSize: 14, color: C.text2, textDecoration: "none" }}>{l}</a>
          ))}
        </nav>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <Link href="/signin" style={{ fontSize: 14, color: C.text1, textDecoration: "none", fontWeight: 500 }}>Log In</Link>
          <Link href="/signin" style={{
            background: C.green, color: "#FFFFFF",
            padding: "8px 20px", borderRadius: 999,
            fontSize: 14, fontWeight: 600, textDecoration: "none",
          }}>Get Started</Link>
        </div>
      </header>

      {/* Hero */}
      <section style={{ textAlign: "center", padding: "100px 48px 120px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -60, left: "50%", transform: "translateX(-50%)", width: 700, height: 400, background: "radial-gradient(ellipse, rgba(27,58,45,0.07) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", top: 80, left: "18%", width: 220, height: 220, background: "radial-gradient(circle, rgba(217,119,6,0.09) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", top: 40, right: "18%", width: 200, height: 200, background: "radial-gradient(circle, rgba(27,58,45,0.07) 0%, transparent 70%)", pointerEvents: "none" }} />

        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: C.card, border: `1px solid ${C.border}`, borderRadius: 999, padding: "5px 14px", fontSize: 12, color: C.text2, marginBottom: 32 }}>
          <Leaf size={11} color={C.green} />
          Intelligent Post-Harvest Analysis
        </div>

        <h1 style={{ fontSize: "clamp(36px, 5vw, 56px)", fontWeight: 700, color: C.text1, lineHeight: 1.15, letterSpacing: "-0.02em", maxWidth: 600, margin: "0 auto 20px" }}>
          Smarter Post-Harvest<br />Quality Monitoring
        </h1>

        <p style={{ fontSize: 16, color: C.text2, maxWidth: 440, margin: "0 auto 40px", lineHeight: 1.7 }}>
          Monitor produce conditions, understand quality, predict spoilage risk, and make better decisions with intelligent sensing and AI.
        </p>

        <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
          <Link href="/signin" style={{ background: C.green, color: "#FFFFFF", padding: "12px 28px", borderRadius: 999, fontSize: 14, fontWeight: 600, textDecoration: "none" }}>
            Get Started
          </Link>
          <a href="#workflow" style={{ background: "transparent", color: C.text1, padding: "12px 28px", borderRadius: 999, fontSize: 14, fontWeight: 500, textDecoration: "none", border: `1px solid ${C.border}` }}>
            How It Works
          </a>
        </div>
      </section>

      {/* Workflow */}
      <section id="workflow" style={{ padding: "80px 48px", maxWidth: 960, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <h2 style={{ fontSize: 30, fontWeight: 700, color: C.text1, marginBottom: 10, letterSpacing: "-0.02em" }}>The Navya Workflow</h2>
          <p style={{ fontSize: 15, color: C.text3 }}>A seamless journey from harvest to insight.</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 12 }}>
          {STEPS.slice(0, 3).map((s) => (
            <div key={s.num} style={{ background: s.bg, border: s.dark ? "none" : `1px solid ${C.border}`, borderRadius: 14, padding: 28, minHeight: 160 }}>
              <div style={{ fontSize: 22, marginBottom: 20 }}>{s.icon}</div>
              <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: s.dark ? "rgba(255,255,255,0.5)" : C.text3, marginBottom: 4 }}>Step {s.num}</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: s.dark ? "#FFFFFF" : C.text1, marginBottom: 6 }}>{s.title}</div>
              <div style={{ fontSize: 13, color: s.dark ? "rgba(255,255,255,0.65)" : C.text3, lineHeight: 1.6 }}>{s.desc}</div>
            </div>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {STEPS.slice(3).map((s) => (
            <div key={s.num} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: 28 }}>
              <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: C.text3, marginBottom: 10 }}>Step {s.num}</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: C.text1, marginBottom: 6 }}>{s.title}</div>
              <div style={{ fontSize: 13, color: C.text3, lineHeight: 1.6 }}>{s.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: "80px 48px", maxWidth: 960, margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 48 }}>
          {FEATURES.map((f) => (
            <div key={f.title}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: "#EAF0EC", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, marginBottom: 16 }}>
                {f.icon}
              </div>
              <h3 style={{ fontSize: 17, fontWeight: 700, color: C.text1, marginBottom: 10 }}>{f.title}</h3>
              <p style={{ fontSize: 13, color: C.text3, lineHeight: 1.7 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: `1px solid ${C.border}`, padding: "24px 48px", textAlign: "center", fontSize: 13, color: C.text3 }}>
        © 2026 Navya Agricultural Intelligence · SIH 2026
      </footer>
    </div>
  );
}
