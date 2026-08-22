import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { BatchStatus } from "@prisma/client";

// GET /api/batches — list all batches
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const statusParam = searchParams.get("status");
  const status = statusParam ? (statusParam.toUpperCase() as BatchStatus) : undefined;

  const batches = await prisma.batch.findMany({
    where: status ? { status } : undefined,
    include: {
      aiPredictions: { orderBy: { timestamp: "desc" }, take: 1 },
      _count: { select: { sensorReadings: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json({
    count: batches.length,
    batches: batches.map((b) => {
      const latest = b.aiPredictions[0] ?? null;
      const startMs = new Date(b.harvestDate).getTime();
      const daysMonitored = Math.floor((Date.now() - startMs) / 86_400_000);
      return {
        id: b.id,
        batchId: b.batchId,
        cropType: b.cropType,
        variety: b.variety,
        quantityKg: b.quantityKg,
        harvestDate: b.harvestDate,
        status: b.status,
        deviceId: b.deviceId,
        daysMonitored,
        latestRisk: latest?.riskLevel ?? null,
        latestStage: latest?.deteriorationStage ?? null,
        updatedAt: b.updatedAt,
      };
    }),
  });
}

// POST /api/batches — create a new batch
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.user.role !== "FARMER") {
    return NextResponse.json({ error: "Forbidden: Only Farmers can register batches." }, { status: 403 });
  }

  const body = await request.json();
  const { cropType, variety, quantityKg, deviceId, harvestDate } = body;

  if (!cropType || !quantityKg || !deviceId) {
    return NextResponse.json(
      { error: "cropType, quantityKg and deviceId are required" },
      { status: 400 }
    );
  }

  // Count existing batches for ID generation
  const count = await prisma.batch.count();
  const batchNum = String(count + 1).padStart(3, "0");

  const batch = await prisma.batch.create({
    data: {
      batchId: `NAVYA-BATCH-${batchNum}`,
      cropType,
      variety: variety ?? null,
      quantityKg: parseFloat(quantityKg),
      harvestDate: harvestDate ? new Date(harvestDate) : new Date(),
      deviceId,
      userId: session.user.id,
      status: "CREATED",
    },
  });

  return NextResponse.json(
    {
      message: "Batch registered. Connect your NAVYA device to begin monitoring.",
      batch,
    },
    { status: 201 }
  );
}
