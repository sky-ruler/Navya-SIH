import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

// GET /api/devices
export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const devices = await prisma.device.findMany({
    where: { userId: session.user.id },
    include: {
      _count: { select: { batches: true, sensorReadings: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ count: devices.length, devices });
}

// POST /api/devices — register a new ESP32 device
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { deviceId, name, location, firmwareVersion } = body;

  if (!deviceId || !name) {
    return NextResponse.json({ error: "deviceId and name are required" }, { status: 400 });
  }

  const device = await prisma.device.upsert({
    where: { deviceId },
    update: { name, location, firmwareVersion, lastSeen: new Date(), isOnline: true },
    create: { deviceId, name, location, firmwareVersion, userId: session.user.id },
  });

  return NextResponse.json({ device }, { status: 201 });
}
