"use client";
import Link from "next/link";
import { QrCode, Thermometer, Wind, Droplets, Camera, Cpu, AlertTriangle, PlusCircle, ClipboardCheck, BarChart3, Package } from "lucide-react";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { motion, Variants } from "framer-motion";
import { Skeleton } from "@/components/ui/Skeleton";

const C = {
  bg: "#F5EFE4", card: "#FFFFFF", border: "#E2DAD0",
  green: "#1B3A2D", greenLight: "#EAF0EC",
  text1: "#1B3A2D", text2: "#4A5E50", text3: "#8A9A8E",
  orange: "#D97706", orangeBg: "#FEF3C7",
  red: "#DC2626", redBg: "#FEF2F2",
};

const SENSOR_STATUS = [
  { label: "Device",      icon: Cpu,         status: "ok"      },
  { label: "Camera",      icon: Camera,       status: "ok"      },
  { label: "Temperature", icon: Thermometer,  status: "warning" },
  { label: "Humidity",    icon: Droplets,     status: "ok"      },
  { label: "VOC/Gas",     icon: Wind,         status: "ok"      },
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const [alerts, setAlerts] = useState<any[]>([]);
  
  useEffect(() => {
    if (session?.user?.role === "FARMER") {
      fetch("/api/dashboard/alerts")
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) {
            setAlerts(data);
          }
        })
        .catch(console.error);
    }
  }, [session]);

  if (status === "loading") {
    return (
      <div style={{ minHeight: "100vh", background: C.bg, padding: "40px 32px", fontFamily: "Inter, sans-serif" }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <Skeleton className="h-10 w-64 mx-auto mb-2" />
          <Skeleton className="h-5 w-80 mx-auto" />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 24, maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Skeleton className="h-[240px] w-full max-w-[320px]" />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-48 w-full" />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-28 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const name = session?.user?.name?.split(" ")[0] || "User";
  const role = session?.user?.role || "FARMER";
  const isFarmer = role === "FARMER";
  const isAggregator = role === "AGGREGATOR";

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      style={{ minHeight: "100vh", background: C.bg, padding: "40px 32px", fontFamily: "Inter, sans-serif" }}
    >

      {/* Greeting */}
      <motion.div variants={itemVariants} style={{ textAlign: "center", marginBottom: 40 }}>
        <h1 style={{ fontSize: 32, fontWeight: 700, color: C.text1, letterSpacing: "-0.02em", marginBottom: 8 }}>
          Welcome, {name}.
        </h1>
        <p style={{ fontSize: 15, color: C.text3 }}>
          {isFarmer 
            ? "Monitor your harvest and track real-time quality deterioration."
            : "Scan incoming batches and assess produce quality."}
        </p>
      </motion.div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 24, maxWidth: 1100, margin: "0 auto" }}>

        {/* Left — Main Actions */}
        <motion.div variants={itemVariants} style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ textAlign: "center" }}>
            {/* Primary Action Icon */}
            <div style={{
              width: 100, height: 100, borderRadius: "50%",
              background: C.green,
              display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 auto 24px",
            }}>
              {isAggregator ? (
                <QrCode size={44} color="#FFFFFF" />
              ) : (
                <PlusCircle size={44} color="#FFFFFF" />
              )}
            </div>

            <h2 style={{ fontSize: 20, fontWeight: 700, color: C.text1, marginBottom: 8 }}>
              {isAggregator ? "Scan Batch" : "Register Batch"}
            </h2>
            <p style={{ fontSize: 14, color: C.text3, maxWidth: 300, margin: "0 auto 28px", lineHeight: 1.6 }}>
              {isAggregator 
                ? "Scan the QR attached to a produce batch to begin quality assessment."
                : "Register a new batch of produce and link it to a monitoring device."}
            </p>

            <Link href={isAggregator ? "/scan" : "/batches/new"} style={{
              display: "inline-block",
              background: C.green, color: "#FFFFFF",
              padding: "13px 40px", borderRadius: 8,
              fontSize: 15, fontWeight: 600, textDecoration: "none",
            }}>
              {isAggregator ? "Scan QR Code" : "Register New Batch"}
            </Link>

            {/* Status pill (Farmer specific) */}
            {isFarmer && (
              <div style={{ marginTop: 32, display: "inline-flex", alignItems: "center", gap: 8, background: C.card, border: `1px solid ${C.border}`, borderRadius: 999, padding: "6px 16px" }}>
                <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#16A34A" }} />
                <span style={{ fontSize: 13, color: C.text2 }}>Monitoring System Connected</span>
              </div>
            )}
          </div>
        </motion.div>

        {/* Right — Cards */}
        <motion.div variants={itemVariants} style={{ display: "flex", flexDirection: "column", gap: 16 }}>

          {/* AI Insights / Alerts */}
          {isFarmer && alerts.length > 0 ? (
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                <AlertTriangle size={16} color={C.orange} />
                <span style={{ fontSize: 15, fontWeight: 600, color: C.text1 }}>AI Insights</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {alerts.map((alert: any) => {
                  const isHighRisk = alert.riskLevel === "HIGH" || alert.riskLevel === "VERY_HIGH";
                  return (
                    <div key={alert.batchId} style={{ background: isHighRisk ? C.redBg : C.orangeBg, border: `1px solid ${isHighRisk ? '#FECACA' : '#FDE68A'}`, borderRadius: 8, padding: "12px 14px", display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 10, height: 10, borderRadius: "50%", background: isHighRisk ? C.red : C.orange, flexShrink: 0 }} />
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 500, color: C.text1 }}>
                          {alert.recommendation}
                        </div>
                        <div style={{ fontSize: 12, color: C.text3 }}>Batch: {alert.batchId} • Score: {alert.conditionScore}/100</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            isFarmer && (
              <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                  <AlertTriangle size={16} color={"#16A34A"} />
                  <span style={{ fontSize: 15, fontWeight: 600, color: C.text1 }}>AI Insights</span>
                </div>
                <div style={{ background: "#F0FDF4", border: `1px solid #DCFCE7`, borderRadius: 8, padding: "12px 14px", display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#16A34A", flexShrink: 0 }} />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500, color: C.text1 }}>
                      All systems optimal
                    </div>
                    <div style={{ fontSize: 12, color: C.text3 }}>Waiting for telemetry...</div>
                  </div>
                </div>
              </div>
            )
          )}

          {/* Role-Specific Secondary Card */}
          {isFarmer ? (
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                <span style={{ fontSize: 15, fontWeight: 600, color: C.text1 }}>Monitoring Unit</span>
                <span style={{ fontSize: 12, color: C.text3 }}>Last Sync: 2 min ago</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {SENSOR_STATUS.map(({ label, icon: Icon, status }) => (
                  <div key={label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <Icon size={15} color={C.text3} />
                      <span style={{ fontSize: 14, color: C.text2 }}>{label}</span>
                    </div>
                    <div style={{
                      width: 10, height: 10, borderRadius: "50%",
                      background: status === "warning" ? C.orange : "#16A34A",
                    }} />
                  </div>
                ))}
              </div>
            </div>
          ) : (
             <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                <span style={{ fontSize: 15, fontWeight: 600, color: C.text1 }}>Recent Assessments</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {[
                  { id: "TOM-024", quality: "Excellent", time: "1h ago" },
                  { id: "APP-089", quality: "Good", time: "3h ago" },
                  { id: "MAN-012", quality: "Poor", time: "5h ago" }
                ].map((item) => (
                  <div key={item.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: 8, borderBottom: `1px solid ${C.border}` }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 500, color: C.text1 }}>{item.id}</div>
                      <div style={{ fontSize: 12, color: C.text3 }}>{item.time}</div>
                    </div>
                    <span style={{ 
                      fontSize: 12, fontWeight: 500, 
                      color: item.quality === "Poor" ? "#DC2626" : "#16A34A",
                      background: item.quality === "Poor" ? "#FEF2F2" : "#F0FDF4",
                      padding: "4px 8px", borderRadius: 12
                    }}>
                      {item.quality}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick actions - Shared but with different links based on role */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <Link href={isFarmer ? "/batches" : "/assessments"} style={{
              background: C.card, border: `1px solid ${C.border}`,
              borderRadius: 10, padding: "14px 16px",
              textDecoration: "none", textAlign: "center",
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center"
            }}>
              <Package size={24} color={C.green} style={{ marginBottom: 8 }} />
              <div style={{ fontSize: 13, fontWeight: 600, color: C.text1 }}>
                {isFarmer ? "My Batches" : "Inventory"}
              </div>
            </Link>
            <Link href="/analytics" style={{
              background: C.card, border: `1px solid ${C.border}`,
              borderRadius: 10, padding: "14px 16px",
              textDecoration: "none", textAlign: "center",
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center"
            }}>
              <BarChart3 size={24} color={C.green} style={{ marginBottom: 8 }} />
              <div style={{ fontSize: 13, fontWeight: 600, color: C.text1 }}>Analytics</div>
            </Link>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
