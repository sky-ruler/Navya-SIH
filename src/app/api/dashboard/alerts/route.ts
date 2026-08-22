import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Only farmers have batches
    if (session.user.role !== "FARMER") {
      return NextResponse.json([]);
    }

    // Find the latest AI prediction for all active batches owned by this farmer
    const activeBatches = await prisma.batch.findMany({
      where: {
        userId: session.user.id,
        status: { in: ["CREATED", "MONITORING"] }
      },
      include: {
        aiPredictions: {
          orderBy: { timestamp: 'desc' },
          take: 1
        }
      }
    });

    const alerts = activeBatches.map(batch => {
      const prediction = batch.aiPredictions[0];
      if (!prediction) return null;
      
      return {
        batchId: batch.batchId,
        cropType: batch.cropType,
        riskLevel: prediction.riskLevel,
        conditionScore: prediction.conditionScore,
        recommendation: prediction.recommendation,
        timestamp: prediction.timestamp
      };
    }).filter(Boolean);

    return NextResponse.json(alerts);

  } catch (error) {
    console.error("Error fetching dashboard alerts:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
