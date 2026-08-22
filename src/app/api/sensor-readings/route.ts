import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/sensor-readings?batchId=batch_001&limit=50
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const batchId = searchParams.get("batchId");
  const limit = parseInt(searchParams.get("limit") ?? "100");

  if (!batchId) {
    return NextResponse.json({ error: "batchId is required" }, { status: 400 });
  }

  const readings = await prisma.sensorReading.findMany({
    where: { batchId },
    orderBy: { timestamp: "desc" },
    take: limit,
  });

  return NextResponse.json({ count: readings.length, readings: readings.reverse() });
}

// POST /api/sensor-readings — ingest a reading from ESP32
// Body: { deviceId, batchId, temperature, humidity, vocRaw, weightKg?, isOfflineSync? }
export async function POST(request: Request) {
  const body = await request.json();
  const { deviceId, batchId, temperature, humidity, vocRaw, weightKg, isOfflineSync } = body;

  if (!deviceId || !batchId || temperature === undefined || humidity === undefined || vocRaw === undefined) {
    return NextResponse.json(
      { error: "deviceId, batchId, temperature, humidity and vocRaw are required" },
      { status: 400 }
    );
  }

  // Get the baseline (first reading for this batch)
  const baseline = await prisma.sensorReading.findFirst({
    where: { batchId },
    orderBy: { timestamp: "asc" },
  });

  const vocBaseline = baseline?.vocRaw ?? vocRaw;
  const vocChange = vocBaseline > 0 ? ((vocRaw - vocBaseline) / vocBaseline) * 100 : 0;

  // Save the reading
  const reading = await prisma.sensorReading.create({
    data: {
      batchId,
      deviceId,
      temperature: parseFloat(temperature),
      humidity: parseFloat(humidity),
      vocRaw: parseFloat(vocRaw),
      vocBaseline,
      vocChange: parseFloat(vocChange.toFixed(2)),
      weightKg: weightKg != null ? parseFloat(weightKg) : null,
      isOfflineSync: isOfflineSync ?? false,
    },
  });

  // Update device lastSeen
  await prisma.device.update({
    where: { deviceId },
    data: { lastSeen: new Date(), isOnline: true },
  }).catch(() => null); // ignore if device not found

  // Update batch updatedAt
  await prisma.batch.update({
    where: { id: batchId },
    data: { updatedAt: new Date() },
  }).catch(() => null);

  // Trigger AI prediction if ML server is configured
  const ML_URL = process.env.ML_SERVER_URL;
  let prediction = null;

  if (ML_URL) {
    try {
      const batchInfo = await prisma.batch.findUnique({ where: { id: batchId } });
      const recentReadings = await prisma.sensorReading.findMany({
        where: { batchId },
        orderBy: { timestamp: "desc" },
        take: 10,
      });

      const mlRes = await fetch(`${ML_URL}/predict/fusion`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          crop_type: batchInfo?.cropType ?? "Tomatoes",
          temperature,
          humidity,
          voc_raw: vocRaw,
          voc_baseline: vocBaseline,
          voc_change_pct: vocChange,
          days_since_harvest: Math.floor(
            (Date.now() - new Date(batchInfo?.harvestDate ?? Date.now()).getTime()) / 86_400_000
          ),
          readings_history: recentReadings.map((r) => ({
            temperature: r.temperature,
            humidity: r.humidity,
            voc_change_pct: r.vocChange ?? 0,
          })),
        }),
      });

      if (mlRes.ok) {
        const mlData = await mlRes.json();
        prediction = await prisma.aIPrediction.create({
          data: {
            batchId,
            deteriorationStage: mlData.deterioration_stage ?? "STAGE_1_FRESH",
            riskLevel: mlData.risk_level ?? "LOW",
            confidence: mlData.confidence ?? 0.8,
            conditionScore: mlData.condition_score ?? 100,
            dominantSignals: JSON.stringify(mlData.dominant_signals ?? []),
            visualContribution: mlData.visual_contribution ?? 0.33,
            sensorContribution: mlData.sensor_contribution ?? 0.34,
            trendContribution: mlData.trend_contribution ?? 0.33,
            explanation: mlData.explanation ?? "",
            recommendation: mlData.recommendation ?? "Continue monitoring.",
            recommendationCode: mlData.recommendation_code ?? "MONITOR",
          },
        });
      }
    } catch (err) {
      console.error("ML inference failed:", err);
    }
  }

  return NextResponse.json({ reading, prediction }, { status: 201 });
}
