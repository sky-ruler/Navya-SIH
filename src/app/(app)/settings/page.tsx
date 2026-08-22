"use client";
import { useState } from "react";
import { useNavyaStore } from "@/store/navya-store";
import { Bell, Thermometer, Wind, Shield, Save } from "lucide-react";

const C = {
  bg: "rgba(240,253,244,0.4)", card: "rgba(255,255,255,0.68)", border: "rgba(187,247,208,0.65)", borderL: "rgba(209,250,229,0.55)",
  green: "#22C55E", greenBg: "rgba(220,252,231,0.55)", greenDeep: "#16A34A",
  text1: "#14532D", text2: "#166534", text3: "#4B7A5E",
};

type AlertThresholds = {
  tempMax: number;
  humidityMax: number;
  vocChangeAlert: number;
  conditionScoreAlert: number;
};

type NotificationSettings = {
  pushEnabled: boolean;
  emailEnabled: boolean;
  criticalOnly: boolean;
  dailySummary: boolean;
};

function Toggle({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button
      onClick={onChange}
      style={{
        width: 40, height: 22, borderRadius: 11, border: "none", cursor: "pointer",
        background: checked ? C.green : C.border,
        position: "relative", transition: "background 0.2s",
        flexShrink: 0,
      }}
    >
      <div style={{
        position: "absolute", top: 3, left: checked ? 21 : 3, width: 16, height: 16,
        borderRadius: "50%", background: "#FFFFFF", transition: "left 0.2s",
      }} />
    </button>
  );
}

function Slider({ value, min, max, onChange, unit }: { value: number; min: number; max: number; onChange: (v: number) => void; unit: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <input
        type="range" min={min} max={max} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ flex: 1, accentColor: C.green }}
      />
      <span style={{ fontSize: 13, fontWeight: 600, color: C.text1, fontFamily: "JetBrains Mono, monospace", minWidth: 52, textAlign: "right" }}>
        {value}{unit}
      </span>
    </div>
  );
}

export default function SettingsPage() {
  useNavyaStore(); // connect store
  const [thresholds, setThresholds] = useState<AlertThresholds>({
    tempMax: 25, humidityMax: 75, vocChangeAlert: 20, conditionScoreAlert: 45,
  });
  const [notifications, setNotifications] = useState<NotificationSettings>({
    pushEnabled: true, emailEnabled: true, criticalOnly: false, dailySummary: true,
  });
  const [saved, setSaved] = useState(false);

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div style={{ padding: "28px 32px", background: C.bg, minHeight: "100vh", maxWidth: 700 }}>

      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: C.text3, marginBottom: 4 }}>
          Settings
        </div>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: C.text1 }}>Preferences</h1>
        <p style={{ fontSize: 13, color: C.text3, marginTop: 4 }}>Configure alert thresholds and notification preferences</p>
      </div>


      {/* Alert thresholds */}
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 24, marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20 }}>
          <div style={{ width: 28, height: 28, borderRadius: 6, background: "#FEF2F2", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Shield style={{ width: 14, height: 14, color: "#DC2626" }} />
          </div>
          <div style={{ fontSize: 14, fontWeight: 600, color: C.text1 }}>Alert Thresholds</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
              <Thermometer style={{ width: 14, height: 14, color: "#D97706" }} />
              <span style={{ fontSize: 13, fontWeight: 500, color: C.text2 }}>Max Temperature</span>
            </div>
            <Slider value={thresholds.tempMax} min={15} max={35}
              onChange={(v) => setThresholds({ ...thresholds, tempMax: v })} unit="°C" />
          </div>

          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
              <Wind style={{ width: 14, height: 14, color: "#7C3AED" }} />
              <span style={{ fontSize: 13, fontWeight: 500, color: C.text2 }}>Max Humidity</span>
            </div>
            <Slider value={thresholds.humidityMax} min={40} max={95}
              onChange={(v) => setThresholds({ ...thresholds, humidityMax: v })} unit="%" />
          </div>

          <div>
            <div style={{ fontSize: 13, fontWeight: 500, color: C.text2, marginBottom: 8 }}>VOC Change Alert</div>
            <Slider value={thresholds.vocChangeAlert} min={5} max={50}
              onChange={(v) => setThresholds({ ...thresholds, vocChangeAlert: v })} unit="%" />
          </div>

          <div>
            <div style={{ fontSize: 13, fontWeight: 500, color: C.text2, marginBottom: 8 }}>Condition Score Alert (below)</div>
            <Slider value={thresholds.conditionScoreAlert} min={20} max={70}
              onChange={(v) => setThresholds({ ...thresholds, conditionScoreAlert: v })} unit="" />
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 24, marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20 }}>
          <div style={{ width: 28, height: 28, borderRadius: 6, background: C.greenBg, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Bell style={{ width: 14, height: 14, color: C.green }} />
          </div>
          <div style={{ fontSize: 14, fontWeight: 600, color: C.text1 }}>Notifications</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
          {[
            { key: "pushEnabled",   label: "Push notifications",  sub: "Real-time alerts on your device" },
            { key: "emailEnabled",  label: "Email alerts",         sub: "Receive alerts via email" },
            { key: "criticalOnly",  label: "Critical alerts only", sub: "Only HIGH and VERY_HIGH risk events" },
            { key: "dailySummary",  label: "Daily summary",        sub: "Morning digest of all batch statuses" },
          ].map((item, i, arr) => (
            <div key={item.key} style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "14px 0",
              borderBottom: i < arr.length - 1 ? `1px solid ${C.borderL}` : undefined,
            }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500, color: C.text1 }}>{item.label}</div>
                <div style={{ fontSize: 11, color: C.text3, marginTop: 2 }}>{item.sub}</div>
              </div>
              <Toggle
                checked={notifications[item.key as keyof NotificationSettings]}
                onChange={() => setNotifications({ ...notifications, [item.key]: !notifications[item.key as keyof NotificationSettings] })}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Save */}
      <button
        onClick={handleSave}
        style={{
          display: "flex", alignItems: "center", gap: 6,
          padding: "10px 20px", borderRadius: 8, border: "none", cursor: "pointer",
          background: saved ? "#16A34A" : C.green, color: "#FFFFFF",
          fontSize: 13, fontWeight: 600, transition: "background 0.2s",
        }}
      >
        <Save style={{ width: 14, height: 14 }} />
        {saved ? "Saved!" : "Save Settings"}
      </button>
    </div>
  );
}
