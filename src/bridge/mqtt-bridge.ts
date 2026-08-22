import mqtt from "mqtt";
import { PrismaClient } from "@prisma/client";
import { processTelemetry } from "../lib/ai-engine";

const prisma = new PrismaClient();

// Connect to a public broker for testing/demo or a private one
// Here we'll use a public Mosquitto test broker as a fallback if process.env.MQTT_URL is missing
const MQTT_BROKER = process.env.MQTT_URL || "mqtt://test.mosquitto.org";
const MQTT_TOPIC = "navya/telemetry/#";

console.log(`[MQTT Bridge] Connecting to broker at ${MQTT_BROKER}...`);
const client = mqtt.connect(MQTT_BROKER);

client.on("connect", () => {
  console.log(`[MQTT Bridge] Connected to MQTT broker.`);
  client.subscribe(MQTT_TOPIC, (err) => {
    if (err) {
      console.error(`[MQTT Bridge] Failed to subscribe to ${MQTT_TOPIC}`, err);
    } else {
      console.log(`[MQTT Bridge] Subscribed to topic: ${MQTT_TOPIC}`);
    }
  });
});

client.on("message", async (topic, message) => {
  try {
    const payloadStr = message.toString();
    console.log(`[MQTT Bridge] Received on ${topic}:`, payloadStr);
    
    // Expected topic structure: navya/telemetry/<deviceId>
    const topicParts = topic.split("/");
    const deviceId = topicParts[topicParts.length - 1];

    const payload = JSON.parse(payloadStr);

    // Validate payload
    if (payload.temperature === undefined || payload.humidity === undefined) {
      console.warn(`[MQTT Bridge] Payload missing required fields for device ${deviceId}`);
      return;
    }

    // Find active batch for this device
    const batch = await prisma.batch.findFirst({
      where: {
        device: { deviceId },
        status: { in: ["CREATED", "MONITORING"] }
      },
      include: {
        device: true
      },
      orderBy: { createdAt: 'desc' }
    });

    if (!batch) {
      console.warn(`[MQTT Bridge] No active batch found for device ${deviceId}. Ignoring telemetry.`);
      return;
    }

    // Insert the sensor reading
    const reading = await prisma.sensorReading.create({
      data: {
        batchId: batch.id,
        deviceId: batch.deviceId, // This is the internal UUID for the device
        temperature: parseFloat(payload.temperature),
        humidity: parseFloat(payload.humidity),
        eco2: payload.eco2 ? parseFloat(payload.eco2) : null,
        tvoc: payload.tvoc ? parseFloat(payload.tvoc) : null,
        weightKg: payload.weightKg ? parseFloat(payload.weightKg) : null,
      }
    });

    console.log(`[MQTT Bridge] Saved reading for batch ${batch.batchId}: Temp ${reading.temperature}°C, Hum ${reading.humidity}%`);

    // Run the Meta-Fusion AI Layer to generate a prediction based on this new reading
    const prediction = await processTelemetry(batch.id, payload);
    console.log(`[MQTT Bridge] AI Prediction generated: ${prediction.riskLevel} Risk, Score: ${prediction.conditionScore}`);

  } catch (error) {
    console.error(`[MQTT Bridge] Error processing message:`, error);
  }
});

client.on("error", (error) => {
  console.error(`[MQTT Bridge] Connection Error:`, error);
});
