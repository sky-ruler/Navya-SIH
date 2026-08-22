"use client";
import { useNavyaStore } from "@/store/navya-store";
import { timeAgo } from "@/lib/utils";
import { Cpu, Battery, MapPin, Wifi, WifiOff, Camera, Wind, Thermometer, ArrowRight } from "lucide-react";
import Link from "next/link";

const C = {
  bg: "rgba(240,253,244,0.4)", card: "rgba(255,255,255,0.68)", border: "rgba(187,247,208,0.65)", borderL: "rgba(209,250,229,0.55)",
  green: "#22C55E", greenBg: "rgba(220,252,231,0.55)", greenDeep: "#16A34A",
  text1: "#14532D", text2: "#166534", text3: "#4B7A5E",
};

const SENSOR_FLOW = [
  { icon: Camera,      label: "Camera",           sub: "Periodic image capture",        color: C.green },
  { icon: Wind,        label: "VOC / Gas",         sub: "Volatile compound detection",   color: "#7C3AED" },
  { icon: Thermometer, label: "Temp + Humidity",   sub: "Environmental monitoring",      color: "#D97706" },
  { icon: Cpu,         label: "ESP32 Controller",  sub: "IoT controller + timestamping", color: "#2563EB" },
];

export default function DevicesPage() {
  const { devices, batches } = useNavyaStore();
  const online = devices.filter((d) => d.isOnline).length;

  return (
    <div style={{ padding: "28px 32px", background: C.bg, minHeight: "100vh" }}>

      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: C.text3, marginBottom: 4 }}>
          Devices
        </div>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: C.text1 }}>NAVYA Chambers</h1>
        <p style={{ fontSize: 13, color: C.text3, marginTop: 4 }}>
          {devices.length} device{devices.length !== 1 ? "s" : ""} · {online} online
        </p>
      </div>

      {/* Sensor pipeline */}
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 24, marginBottom: 24 }}>
        <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: C.text3, marginBottom: 16 }}>
          Hardware Pipeline
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 0, overflowX: "auto" }}>
          {SENSOR_FLOW.map((item, i) => {
            const Icon = item.icon;
            return (
              <div key={item.label} style={{ display: "flex", alignItems: "center" }}>
                <div style={{
                  display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
                  padding: "16px 20px",
                  background: C.bg, border: `1px solid ${C.border}`, borderRadius: 10,
                  minWidth: 120,
                }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center",
                    background: `${item.color}18`,
                  }}>
                    <Icon style={{ width: 18, height: 18, color: item.color }} />
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: C.text1 }}>{item.label}</div>
                    <div style={{ fontSize: 10, color: C.text3, marginTop: 2 }}>{item.sub}</div>
                  </div>
                </div>
                {i < SENSOR_FLOW.length - 1 && (
                  <ArrowRight style={{ width: 16, height: 16, color: C.text3, margin: "0 4px", flexShrink: 0 }} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Device cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
        {devices.map((device) => {
          const activeBatches = batches.filter((b) => b.deviceId === device.id && b.status === "active");
          const batteryColor = (device.batteryLevel ?? 100) > 50 ? "#16A34A" : (device.batteryLevel ?? 100) > 20 ? "#D97706" : "#DC2626";

          return (
            <div key={device.id} style={{
              background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 22,
            }}>
              {/* Top */}
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 16 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 8, background: C.greenBg,
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <Cpu style={{ width: 18, height: 18, color: C.green }} />
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: C.text1 }}>{device.name}</div>
                    <div style={{ fontSize: 11, color: C.text3, fontFamily: "JetBrains Mono, monospace" }}>{device.deviceId}</div>
                  </div>
                </div>
                <span style={{
                  display: "inline-flex", alignItems: "center", gap: 5,
                  padding: "3px 10px", borderRadius: 999, fontSize: 11, fontWeight: 600,
                  color: device.isOnline ? "#16A34A" : "#6B7280",
                  background: device.isOnline ? "#F0FDF4" : "#F9FAFB",
                  border: `1px solid ${device.isOnline ? "#BBF7D0" : "#E5E7EB"}`,
                }}>
                  {device.isOnline
                    ? <Wifi style={{ width: 11, height: 11 }} />
                    : <WifiOff style={{ width: 11, height: 11 }} />}
                  {device.isOnline ? "Online" : "Offline"}
                </span>
              </div>

              {/* Details */}
              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
                {device.location && (
                  <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: C.text3 }}>
                    <MapPin style={{ width: 12, height: 12 }} />
                    {device.location}
                  </div>
                )}
                {device.batteryLevel != null && (
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Battery style={{ width: 12, height: 12, color: batteryColor }} />
                    <div style={{ flex: 1, height: 4, background: C.borderL, borderRadius: 2, overflow: "hidden" }}>
                      <div style={{ width: `${device.batteryLevel}%`, height: "100%", background: batteryColor, borderRadius: 2 }} />
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 600, color: batteryColor, fontFamily: "JetBrains Mono, monospace" }}>
                      {device.batteryLevel}%
                    </span>
                  </div>
                )}
                {device.firmwareVersion && (
                  <div style={{ fontSize: 11, color: C.text3 }}>
                    Firmware: <span style={{ fontFamily: "JetBrains Mono, monospace", fontWeight: 600, color: C.text2 }}>{device.firmwareVersion}</span>
                  </div>
                )}
                {device.lastSeen && (
                  <div style={{ fontSize: 11, color: C.text3 }}>
                    Last seen: {timeAgo(device.lastSeen)}
                  </div>
                )}
              </div>

              {/* Active batches */}
              <div style={{ borderTop: `1px solid ${C.borderL}`, paddingTop: 12 }}>
                <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: C.text3, marginBottom: 6 }}>
                  Active Batches
                </div>
                {activeBatches.length === 0 ? (
                  <div style={{ fontSize: 12, color: C.text3 }}>No active batches</div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    {activeBatches.map((b) => (
                      <Link key={b.id} href={`/batches/${b.id}`} style={{
                        display: "flex", alignItems: "center", justifyContent: "space-between",
                        padding: "6px 10px", borderRadius: 6, background: C.greenBg,
                        textDecoration: "none",
                      }}>
                        <span style={{ fontSize: 12, fontWeight: 600, color: C.greenDeep, fontFamily: "JetBrains Mono, monospace" }}>
                          {b.batchId}
                        </span>
                        <span style={{ fontSize: 11, color: C.text3 }}>{b.cropType}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
