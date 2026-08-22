import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { ClipboardCheck } from "lucide-react";
import { timeAgo } from "@/lib/utils";
import Link from "next/link";

const C = {
  bg: "#F5EFE4", card: "#FFFFFF", border: "#E2DAD0",
  green: "#1B3A2D", text1: "#1B3A2D", text2: "#4A5E50", text3: "#8A9A8E",
};

export default async function AssessmentsPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/signin");
  }

  // Only aggregators have assessments
  if (session.user.role !== "AGGREGATOR") {
    redirect("/dashboard");
  }

  const assessments = await prisma.qualityAssessment.findMany({
    where: { assessorId: session.user.id },
    include: { batch: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div style={{ padding: "28px 32px", background: C.bg, minHeight: "100vh", fontFamily: "Inter, sans-serif" }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 28 }}>
        <div>
          <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: C.text3, marginBottom: 4 }}>
            Aggregator
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: C.text1 }}>My Assessments</h1>
          <p style={{ fontSize: 13, color: C.text3, marginTop: 4 }}>History of batches you have inspected and graded.</p>
        </div>
        <Link href="/scan" style={{
          display: "flex", alignItems: "center", gap: 6, padding: "8px 16px",
          borderRadius: 8, background: "#16A34A", color: "#FFF",
          fontSize: 13, fontWeight: 600, textDecoration: "none",
        }}>
          <ClipboardCheck style={{ width: 14, height: 14 }} /> New Assessment
        </Link>
      </div>

      {assessments.length === 0 ? (
        <div style={{
          background: C.card, border: `1px solid ${C.border}`, borderRadius: 12,
          padding: "60px 24px", textAlign: "center",
        }}>
          <ClipboardCheck style={{ width: 32, height: 32, color: C.text3, margin: "0 auto 12px" }} />
          <div style={{ fontSize: 15, fontWeight: 600, color: C.text1, marginBottom: 4 }}>No assessments yet</div>
          <div style={{ fontSize: 13, color: C.text3 }}>Scan a batch's QR code to begin an assessment.</div>
        </div>
      ) : (
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: "#FAFBFA", borderBottom: `1px solid ${C.border}` }}>
                <th style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 600, color: C.text3, textTransform: "uppercase" }}>Date</th>
                <th style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 600, color: C.text3, textTransform: "uppercase" }}>Batch</th>
                <th style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 600, color: C.text3, textTransform: "uppercase" }}>Crop</th>
                <th style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 600, color: C.text3, textTransform: "uppercase" }}>Score</th>
                <th style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 600, color: C.text3, textTransform: "uppercase" }}>Shelf Life</th>
              </tr>
            </thead>
            <tbody>
              {assessments.map((a) => (
                <tr key={a.id} style={{ borderBottom: `1px solid ${C.border}` }}>
                  <td style={{ padding: "14px 16px", color: C.text2 }}>{new Date(a.createdAt).toLocaleDateString()}</td>
                  <td style={{ padding: "14px 16px", fontWeight: 700, color: "#16A34A", fontFamily: "monospace" }}>
                    <Link href={`/batches/${a.batch.id}`} style={{ color: "inherit", textDecoration: "none" }}>
                      {a.batch.batchId}
                    </Link>
                  </td>
                  <td style={{ padding: "14px 16px", color: C.text1 }}>{a.batch.cropType}</td>
                  <td style={{ padding: "14px 16px" }}>
                    <span style={{ 
                      padding: "2px 8px", borderRadius: 999, fontSize: 11, fontWeight: 600,
                      background: a.conditionScore > 75 ? "#F0FDF4" : a.conditionScore > 50 ? "#FFFBEB" : "#FEF2F2",
                      color: a.conditionScore > 75 ? "#16A34A" : a.conditionScore > 50 ? "#D97706" : "#DC2626",
                      border: `1px solid ${a.conditionScore > 75 ? "#BBF7D0" : a.conditionScore > 50 ? "#FDE68A" : "#FECACA"}`
                    }}>
                      {a.conditionScore}/100
                    </span>
                  </td>
                  <td style={{ padding: "14px 16px", color: C.text2, fontWeight: 500 }}>{a.shelfLife}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
