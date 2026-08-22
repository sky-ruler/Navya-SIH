import { NextResponse } from "next/server";
import { MOCK_BATCHES, IS_DEMO_MODE } from "@/lib/mock-data";
import type { AIPrediction } from "@/lib/types";

const ML_URL = process.env.ML_SERVER_URL; // e.g. http://localhost:8000

// GET /api/ai-predictions?batchId=batch_001
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const batchId = searchParams.get("batchId");

  if (!batchId) {
    return NextResponse.json({ error: "batchId is required" }, { status: 400 });
  }

  const batch = MOCK_BATCHES.find((b) => b.id === batchId);
  if (!batch) {
    return NextResponse.json({ error: "Batch not found" }, { status: 404 });
  }

  return NextResponse.json({
    demo: IS_DEMO_MODE,
    count: batch.aiPredictions.length,
    latest: batch.aiPredictions.slice(-1)[0] ?? null,
    history: batch.aiPredictions,
  });
}

// POST /api/ai-predictions — trigger AI assessment for a batch
// Body: { batchId, sensorReading?: {...}, imageBase64?: string }
// When ML_SERVER_URL is set, calls the FastAPI fusion endpoint.
// Falls back to mock acknowledgment otherwise.
export async function POST(request: Request) {
  const body = await request.json();
  const { batchId, sensorReading, imageBase64 } = body;

  if (!batchId) {
    return NextResponse.json({ error: "batchId is required" }, { status: 400 });
  }

  // ── Real ML inference ────────────────────────────────────────
  if (ML_URL && sensorReading) {
    try {
      const formData = new FormData();
      formData.append("sensor_data", JSON.stringify(sensorReading));

      // Attach image if provided (base64 → Blob)
      if (imageBase64) {
        const match = imageBase64.match(/^data:([^;]+);base64,(.+)$/);
        if (match) {
          const mimeType = match[1];
          const binary   = Buffer.from(match[2], "base64");
          const blob     = new Blob([binary], { type: mimeType });
          formData.append("image", blob, "produce.jpg");
        }
      }

      const mlRes = await fetch(`${ML_URL}/predict/fusion`, {
        method: "POST",
        body:   formData,
        signal: AbortSignal.timeout(15_000),
      });

      if (!mlRes.ok) {
        const err = await mlRes.text();
        throw new Error(`ML server error ${mlRes.status}: ${err}`);
      }

      const { prediction } = await mlRes.json() as { prediction: AIPrediction };

      const result: AIPrediction = {
        id:                 `ai_${Date.now()}`,
        batchId,
        timestamp:          new Date().toISOString(),
        deteriorationStage: prediction.deteriorationStage,
        riskLevel:          prediction.riskLevel,
        confidence:         prediction.confidence,
        dominantSignals:    prediction.dominantSignals,
        visualContribution: prediction.visualContribution,
        sensorContribution: prediction.sensorContribution,
        trendContribution:  prediction.trendContribution,
        explanation:        prediction.explanation,
        recommendation:     prediction.recommendation,
        recommendationCode: prediction.recommendationCode,
      };

      return NextResponse.json({ ok: true, demo: false, prediction: result });
    } catch (err) {
      console.error("[ai-predictions] ML server call failed:", err);
      // Fall through to mock response so the UI never breaks
    }
  }

  // ── Demo / fallback ──────────────────────────────────────────
  return NextResponse.json({
    demo: true,
    message: "AI assessment queued. Result will be available within 30 seconds.",
    batchId,
    assessmentId: `ai_${Date.now()}`,
    hint: ML_URL
      ? "ML server was unreachable — returned mock acknowledgment."
      : "Set ML_SERVER_URL=http://localhost:8000 and include sensorReading in the body to use real inference.",
  }, { status: 202 });
}
