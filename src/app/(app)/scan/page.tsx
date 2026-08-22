"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { QrCode, CheckCircle, Search } from "lucide-react";
import { Html5QrcodeScanner } from "html5-qrcode";

const C = {
  bg: "#F5EFE4", card: "#FFFFFF", border: "#E2DAD0",
  green: "#1B3A2D", text1: "#1B3A2D", text2: "#4A5E50", text3: "#8A9A8E",
  orange: "#D97706", orangeBg: "#FEF9F0",
};

export default function ScanPage() {
  const router = useRouter();
  const [scannedBatchId, setScannedBatchId] = useState("");
  const [manualBatchId, setManualBatchId] = useState("");

  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      "qr-reader",
      { fps: 10, qrbox: { width: 250, height: 250 } },
      false
    );

    scanner.render(
      (decodedText) => {
        // Stop scanning once we have a result
        scanner.clear();
        setScannedBatchId(decodedText);
      },
      (error) => {
        // Ignore minor read errors while scanning
      }
    );

    return () => {
      scanner.clear().catch(console.error);
    };
  }, []);

  function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (manualBatchId.trim()) {
      setScannedBatchId(manualBatchId.trim());
    }
  }

  useEffect(() => {
    if (scannedBatchId) {
      // Redirect to the batch's passport or assessment page
      // Using /batches/[batchId] which we will fetch using the real batchId (e.g. NAVYA-BATCH-001)
      router.push(`/batches/${scannedBatchId}`);
    }
  }, [scannedBatchId, router]);

  return (
    <div style={{ minHeight: "100vh", background: C.bg, padding: "40px 32px", fontFamily: "Inter, sans-serif" }}>
      <div style={{ maxWidth: 700, margin: "0 auto", textAlign: "center" }}>

        <h1 style={{ fontSize: 28, fontWeight: 700, color: C.text1, letterSpacing: "-0.01em", marginBottom: 8 }}>Scan Batch</h1>
        <p style={{ fontSize: 14, color: C.text3, marginBottom: 32 }}>Scan the QR code attached to the produce batch.</p>

        {/* Scanner view */}
        <div style={{
          background: C.card, border: `1px solid ${C.border}`,
          borderRadius: 16, overflow: "hidden",
          maxWidth: 380, margin: "0 auto 24px",
          position: "relative",
        }}>
          {scannedBatchId ? (
            <div style={{ padding: "40px 20px", display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
              <div style={{ width: 48, height: 48, borderRadius: "50%", background: C.green, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <CheckCircle size={24} color="#FFFFFF" />
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 18, fontWeight: 600, color: C.text1 }}>Batch Found</div>
                <div style={{ fontSize: 14, color: C.text3 }}>{scannedBatchId}</div>
              </div>
              <p style={{ fontSize: 14, color: C.text3, marginTop: 12 }}>Redirecting...</p>
            </div>
          ) : (
            <div id="qr-reader" style={{ width: "100%" }} />
          )}
        </div>

        {!scannedBatchId && (
          <div style={{ maxWidth: 380, margin: "0 auto" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "24px 0" }}>
              <div style={{ flex: 1, height: 1, background: C.border }} />
              <div style={{ fontSize: 12, color: C.text3, fontWeight: 500 }}>OR</div>
              <div style={{ flex: 1, height: 1, background: C.border }} />
            </div>

            <form onSubmit={handleManualSubmit} style={{ display: "flex", gap: 8 }}>
              <input
                type="text"
                placeholder="Enter Batch ID manually"
                value={manualBatchId}
                onChange={(e) => setManualBatchId(e.target.value)}
                style={{
                  flex: 1, padding: "12px 14px",
                  border: `1px solid ${C.border}`, borderRadius: 8,
                  background: C.card, color: C.text1,
                  fontSize: 14, outline: "none", fontFamily: "Inter, sans-serif",
                }}
              />
              <button type="submit" style={{
                background: C.green, color: "#FFFFFF",
                border: "none", borderRadius: 8,
                padding: "0 16px", cursor: "pointer",
              }}>
                <Search size={18} />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
