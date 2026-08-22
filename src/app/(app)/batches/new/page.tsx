"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { MapPin, ChevronDown, ChevronRight, Plus, Cpu, Loader2 } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";

const C = {
  bg: "#F5EFE4", card: "#FFFFFF", border: "#E2DAD0",
  green: "#1B3A2D", text1: "#1B3A2D", text2: "#4A5E50", text3: "#8A9A8E",
  inputBg: "#F5EFE4",
};

const inp: React.CSSProperties = {
  width: "100%", padding: "12px 14px",
  border: `1px solid ${C.border}`, borderRadius: 8,
  background: C.inputBg, color: C.text1,
  fontSize: 14, outline: "none", fontFamily: "Inter, sans-serif",
};

const TOMATO_VARIETIES = ["Roma", "Cherry", "Beefsteak", "Heirloom", "Plum", "Grape", "Other"];

export default function NewBatchPage() {
  const router = useRouter();
  const { data: session } = useSession();
  
  const [step, setStep] = useState<"form" | "loading" | "done">("form");
  const [qty, setQty] = useState("");
  const [variety, setVariety] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [deviceId, setDeviceId] = useState("");
  
  const [devices, setDevices] = useState<any[]>([]);
  const [createdBatch, setCreatedBatch] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchDevices() {
      try {
        const res = await fetch("/api/devices");
        if (res.ok) {
          const data = await res.json();
          // Filter devices for this user if we want, but currently API returns all or we can just show them
          // In a real scenario, /api/devices should only return devices for session.user.id
          setDevices(data.devices || []);
          if (data.devices?.length > 0) {
            setDeviceId(data.devices[0].id);
          }
        }
      } catch (err) {
        console.error("Failed to load devices", err);
      }
    }
    if (session) {
      fetchDevices();
    }
  }, [session]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!qty || !variety || !deviceId) {
      setError("Please fill all required fields.");
      return;
    }

    setStep("loading");
    setError("");

    try {
      const res = await fetch("/api/batches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cropType: "Tomatoes",
          variety,
          quantityKg: qty,
          deviceId,
          harvestDate: date,
          userId: session?.user?.id
        })
      });

      if (!res.ok) throw new Error("Failed to register batch");

      const data = await res.json();
      setCreatedBatch(data.batch);
      setStep("done");
      toast.success("Batch Registered successfully!");
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to register batch");
      setError(err.message || "Failed to register batch");
      setStep("form");
    }
  }

  if (step === "loading") {
    return (
      <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
        <Loader2 className="animate-spin" size={32} color={C.green} style={{ marginBottom: 16 }} />
        <p style={{ color: C.text2, fontFamily: "Inter, sans-serif" }}>Registering batch...</p>
      </div>
    );
  }

  if (step === "done" && createdBatch) {
    return (
      <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", padding: 24, fontFamily: "Inter, sans-serif" }}>
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 40, maxWidth: 420, width: "100%", textAlign: "center" }}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>✅</div>
          <h2 style={{ fontSize: 22, fontWeight: 700, color: C.text1, marginBottom: 8 }}>Batch Registered!</h2>
          <p style={{ fontSize: 14, color: C.text3, marginBottom: 28 }}>Your batch <strong>{createdBatch.batchId}</strong> is now being monitored.</p>
          <div style={{ background: "#FFFFFF", padding: 16, borderRadius: 12, border: `1px solid ${C.border}`, display: "inline-block", marginBottom: 24 }}>
            {/* The QR code encodes the batch ID so aggregators can scan it */}
            <QRCodeSVG value={createdBatch.batchId} size={140} bgColor="#FFFFFF" fgColor={C.green} level="M" />
          </div>
          <p style={{ fontSize: 13, color: C.text3, marginBottom: 24 }}>Attach this QR code to the batch container.</p>
          <button onClick={() => router.push("/dashboard")} style={{ width: "100%", padding: "13px", borderRadius: 8, border: "none", background: C.green, color: "#FFFFFF", fontSize: 15, fontWeight: 600, cursor: "pointer", fontFamily: "Inter, sans-serif" }}>
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: C.bg, padding: "40px 32px", fontFamily: "Inter, sans-serif" }}>
      <div style={{ maxWidth: 680, margin: "0 auto" }}>

        <h1 style={{ fontSize: 28, fontWeight: 700, color: C.text1, letterSpacing: "-0.01em", marginBottom: 6 }}>Register New Batch</h1>
        <p style={{ fontSize: 14, color: C.text3, marginBottom: 32 }}>Enter details to initiate tracking for a new harvest cycle.</p>

        <form onSubmit={handleSubmit}>
          {error && (
            <div style={{ padding: 12, background: "#FEF2F2", color: "#DC2626", borderRadius: 8, marginBottom: 16, fontSize: 14 }}>
              {error}
            </div>
          )}

          <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, overflow: "hidden" }}>

            {/* Quantity */}
            <div style={{ padding: "20px 24px", borderBottom: `1px solid ${C.border}` }}>
              <label style={{ fontSize: 13, fontWeight: 500, color: C.text1, display: "block", marginBottom: 8 }}>Quantity (kg)</label>
              <input type="number" step="0.1" placeholder="e.g. 100" value={qty} onChange={(e) => setQty(e.target.value)} style={inp} required />
            </div>

            {/* Crop Variety */}
            <div style={{ padding: "20px 24px", borderBottom: `1px solid ${C.border}` }}>
              <label style={{ fontSize: 13, fontWeight: 500, color: C.text1, display: "block", marginBottom: 8 }}>Crop Variety</label>
              <div style={{ position: "relative" }}>
                <select value={variety} onChange={(e) => setVariety(e.target.value)} style={{ ...inp, appearance: "none", paddingRight: 36 }} required>
                  <option value="">Select variety...</option>
                  {TOMATO_VARIETIES.map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
                <ChevronDown size={16} color={C.text3} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
              </div>
            </div>

            {/* Harvest Date */}
            <div style={{ padding: "20px 24px", borderBottom: `1px solid ${C.border}` }}>
              <label style={{ fontSize: 13, fontWeight: 500, color: C.text1, display: "block", marginBottom: 8 }}>Harvest Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={inp} required />
            </div>

            {/* Monitoring Unit Assignment */}
            <div style={{ padding: "20px 24px" }}>
              <label style={{ fontSize: 13, fontWeight: 500, color: C.text1, display: "block", marginBottom: 8 }}>Assign Monitoring Unit</label>
              <div style={{ position: "relative" }}>
                <Cpu size={15} color={C.text3} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
                <select value={deviceId} onChange={(e) => setDeviceId(e.target.value)} style={{ ...inp, paddingLeft: 34, appearance: "none" }} required>
                  <option value="">Select device...</option>
                  {devices.map((d) => (
                    <option key={d.id} value={d.id}>{d.name} ({d.deviceId})</option>
                  ))}
                </select>
                <ChevronDown size={16} color={C.text3} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
              </div>
              {devices.length === 0 && (
                <p style={{ fontSize: 12, color: "#D97706", marginTop: 8 }}>No devices found. Please register a device first.</p>
              )}
            </div>
          </div>

          <button type="submit" disabled={devices.length === 0} style={{
            width: "100%", marginTop: 20, padding: "15px",
            borderRadius: 10, border: "none",
            background: devices.length === 0 ? "#9CA3AF" : C.green, color: "#FFFFFF",
            fontSize: 15, fontWeight: 600, cursor: devices.length === 0 ? "not-allowed" : "pointer",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            fontFamily: "Inter, sans-serif", transition: "opacity 0.2s"
          }}>
            <Plus size={18} /> Generate Batch Profile & QR
          </button>
        </form>
      </div>
    </div>
  );
}
