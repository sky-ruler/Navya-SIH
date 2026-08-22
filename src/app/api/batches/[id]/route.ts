import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

// GET /api/batches/:id — full batch with readings, assessments, predictions (QR Lookup)
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const batch = await prisma.batch.findFirst({
    where: { OR: [{ id }, { batchId: id }] },
    include: {
      sensorReadings: { orderBy: { timestamp: "asc" } },
      imageAssessments: { orderBy: { timestamp: "asc" } },
      aiPredictions: { orderBy: { timestamp: "asc" } },
      device: true,
      user: true,
    },
  });

  if (!batch) {
    return NextResponse.json({ error: "Batch not found" }, { status: 404 });
  }

  const startMs = new Date(batch.harvestDate).getTime();
  const daysMonitored = Math.floor((Date.now() - startMs) / 86_400_000);
  const latestPrediction = batch.aiPredictions.slice(-1)[0] ?? null;

  // Build trajectory data for the chart
  const trajectory = batch.aiPredictions.map((p) => {
    const ia = batch.imageAssessments.find(
      (img) => Math.abs(new Date(img.timestamp).getTime() - new Date(p.timestamp).getTime()) < 6 * 3600_000
    );
    return {
      day: Math.floor((new Date(p.timestamp).getTime() - startMs) / 86_400_000),
      timestamp: p.timestamp,
      riskScore: ia ? Math.round(100 - ia.visualQualityScore) : 50,
      riskLevel: p.riskLevel,
      stage: p.deteriorationStage,
      actual: true,
    };
  });

  return NextResponse.json({
    batch: {
      ...batch,
      daysMonitored,
      latestPrediction: latestPrediction
        ? {
            ...latestPrediction,
            dominantSignals: JSON.parse(latestPrediction.dominantSignals as string),
          }
        : null,
      aiPredictions: batch.aiPredictions.map((p) => ({
        ...p,
        dominantSignals: JSON.parse(p.dominantSignals as string),
      })),
      trajectory,
    },
  });
}
