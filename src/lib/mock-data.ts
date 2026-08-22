// ============================================================
// NAVYA — MOCK / DEMO DATA
// IS_DEMO_MODE = true
// Commodity: Tomatoes only (SIH 2026 problem statement)
// ============================================================

export const IS_DEMO_MODE = true;

import type {
  User,
  Device,
  Batch,
  SensorReading,
  ImageAssessment,
  AIPrediction,
  BatchWithData,
  DeteriorationDataPoint,
} from "./types";

// ── Helpers ──────────────────────────────────────────────────
function daysAgo(d: number, hoursOffset = 0): string {
  const date = new Date();
  date.setDate(date.getDate() - d);
  date.setHours(date.getHours() - hoursOffset);
  return date.toISOString();
}

// ── Users ─────────────────────────────────────────────────────
export const MOCK_USER: User = {
  id: "user_001",
  name: "Rajesh Kumar",
  email: "rajesh@navya.farm",
  role: "farmer",
  createdAt: daysAgo(30),
};

// ── Devices ───────────────────────────────────────────────────
export const MOCK_DEVICES: Device[] = [
  {
    id: "dev_001",
    deviceId: "NAVYA-ESP32-001",
    name: "Chamber Unit 1",
    location: "Storage Room A",
    firmwareVersion: "v1.2.4",
    isOnline: true,
    lastSeen: new Date().toISOString(),
    batteryLevel: 87,
    userId: "user_001",
    createdAt: daysAgo(14),
  },
  {
    id: "dev_002",
    deviceId: "NAVYA-ESP32-002",
    name: "Chamber Unit 2",
    location: "Cold Storage B",
    firmwareVersion: "v1.2.4",
    isOnline: false,
    lastSeen: daysAgo(0, 3),
    batteryLevel: 42,
    userId: "user_001",
    createdAt: daysAgo(14),
  },
];

// ── Batch 001: Tomatoes — Day 3 — HIGH RISK (active) ─────────
const BATCH_001_READINGS: SensorReading[] = [
  // Day 1 — baseline
  { id: "sr_001_1", batchId: "batch_001", deviceId: "dev_001", timestamp: daysAgo(3, 0),   temperature: 22.1, humidity: 64.5, vocRaw: 410, vocBaseline: 410, vocChange: 0,     isOfflineSync: false },
  { id: "sr_001_2", batchId: "batch_001", deviceId: "dev_001", timestamp: daysAgo(3, -6),  temperature: 22.4, humidity: 65.2, vocRaw: 418, vocBaseline: 410, vocChange: 1.95,  isOfflineSync: false },
  { id: "sr_001_3", batchId: "batch_001", deviceId: "dev_001", timestamp: daysAgo(3, -12), temperature: 22.8, humidity: 65.8, vocRaw: 422, vocBaseline: 410, vocChange: 2.93,  isOfflineSync: false },
  // Day 2 — slight increase
  { id: "sr_001_4", batchId: "batch_001", deviceId: "dev_001", timestamp: daysAgo(2, 0),   temperature: 23.2, humidity: 67.1, vocRaw: 438, vocBaseline: 410, vocChange: 6.83,  isOfflineSync: false },
  { id: "sr_001_5", batchId: "batch_001", deviceId: "dev_001", timestamp: daysAgo(2, -6),  temperature: 23.6, humidity: 68.3, vocRaw: 452, vocBaseline: 410, vocChange: 10.24, isOfflineSync: false },
  { id: "sr_001_6", batchId: "batch_001", deviceId: "dev_001", timestamp: daysAgo(2, -12), temperature: 23.9, humidity: 69.0, vocRaw: 461, vocBaseline: 410, vocChange: 12.44, isOfflineSync: false },
  // Day 3 — rapid increase
  { id: "sr_001_7", batchId: "batch_001", deviceId: "dev_001", timestamp: daysAgo(1, 4),   temperature: 24.8, humidity: 71.2, vocRaw: 487, vocBaseline: 410, vocChange: 18.78, isOfflineSync: true  },
  { id: "sr_001_8", batchId: "batch_001", deviceId: "dev_001", timestamp: daysAgo(1, 2),   temperature: 25.2, humidity: 72.4, vocRaw: 508, vocBaseline: 410, vocChange: 23.90, isOfflineSync: true  },
  { id: "sr_001_9", batchId: "batch_001", deviceId: "dev_001", timestamp: daysAgo(1, 0),   temperature: 25.6, humidity: 73.1, vocRaw: 524, vocBaseline: 410, vocChange: 27.80, isOfflineSync: false },
  // Latest (today)
  { id: "sr_001_10", batchId: "batch_001", deviceId: "dev_001", timestamp: daysAgo(0, 4),  temperature: 25.9, humidity: 73.8, vocRaw: 541, vocBaseline: 410, vocChange: 31.95, isOfflineSync: false },
  { id: "sr_001_11", batchId: "batch_001", deviceId: "dev_001", timestamp: daysAgo(0, 2),  temperature: 26.1, humidity: 74.2, vocRaw: 558, vocBaseline: 410, vocChange: 36.10, isOfflineSync: false },
];

const BATCH_001_IMAGES: ImageAssessment[] = [
  { id: "img_001_1", batchId: "batch_001", timestamp: daysAgo(3), ripenessStage: "fresh",        defectScore: 0.02, visualQualityScore: 94, colorScore: 0.95, shrivelingScore: 0.01, bruisingScore: 0.02, notes: "Firm, bright red-green, no visible defects" },
  { id: "img_001_2", batchId: "batch_001", timestamp: daysAgo(2), ripenessStage: "ripening",     defectScore: 0.08, visualQualityScore: 81, colorScore: 0.88, shrivelingScore: 0.04, bruisingScore: 0.06, notes: "Colour deepening, minor surface softness" },
  { id: "img_001_3", batchId: "batch_001", timestamp: daysAgo(1), ripenessStage: "ripe",         defectScore: 0.18, visualQualityScore: 67, colorScore: 0.78, shrivelingScore: 0.10, bruisingScore: 0.14, notes: "Fully ripe, slight shrivelling on 2 units, minor bruise marks" },
  { id: "img_001_4", batchId: "batch_001", timestamp: daysAgo(0, 2), ripenessStage: "overripe",  defectScore: 0.31, visualQualityScore: 51, colorScore: 0.65, shrivelingScore: 0.22, bruisingScore: 0.24, notes: "Overripe, visible softening, surface wrinkling" },
];

const BATCH_001_PREDICTIONS: AIPrediction[] = [
  {
    id: "ai_001_1", batchId: "batch_001", timestamp: daysAgo(3),
    deteriorationStage: "stage_1_fresh", riskLevel: "LOW", confidence: 0.94,
    dominantSignals: ["Visual quality high", "VOC baseline stable", "Temperature optimal"],
    visualContribution: 0.55, sensorContribution: 0.30, trendContribution: 0.15,
    explanation: "Tomatoes appear fresh with stable VOC readings at baseline. Temperature and humidity within safe ranges. No deterioration signals detected.",
    recommendation: "Continue normal storage. Schedule next assessment in 24 hours.",
    recommendationCode: "MONITOR",
  },
  {
    id: "ai_001_2", batchId: "batch_001", timestamp: daysAgo(2),
    deteriorationStage: "stage_2_early", riskLevel: "MEDIUM", confidence: 0.88,
    dominantSignals: ["VOC response rising +10%", "Visual ripening progressing", "Temperature slightly elevated"],
    visualContribution: 0.45, sensorContribution: 0.38, trendContribution: 0.17,
    explanation: "Early ripening detected. VOC/gas response has increased 10% from baseline. Visual quality declining gradually. Temperature has risen 1.5°C since Day 1.",
    recommendation: "Monitor more frequently. Increase assessment interval to every 12 hours.",
    recommendationCode: "MONITOR",
  },
  {
    id: "ai_001_3", batchId: "batch_001", timestamp: daysAgo(1),
    deteriorationStage: "stage_3_moderate", riskLevel: "HIGH", confidence: 0.91,
    dominantSignals: ["VOC response +24% from baseline", "Rapid deterioration trend", "Temperature elevated at 25.6°C", "Visual shrivelling detected"],
    visualContribution: 0.35, sensorContribution: 0.42, trendContribution: 0.23,
    explanation: "Significant deterioration acceleration detected. VOC/gas response increased 24% from baseline over 3 days. Temperature remains elevated. Visual assessment shows shrivelling and bruise progression.",
    recommendation: "Prioritize this batch for sale or move to cooler storage immediately.",
    recommendationCode: "PRIORITIZE_SALE",
  },
  {
    id: "ai_001_4", batchId: "batch_001", timestamp: daysAgo(0, 2),
    deteriorationStage: "stage_4_high", riskLevel: "HIGH", confidence: 0.93,
    dominantSignals: ["VOC response +36% from baseline", "Accelerating trend — fastest rate yet", "Temperature 26.1°C — above threshold", "Visible overripening"],
    visualContribution: 0.30, sensorContribution: 0.45, trendContribution: 0.25,
    explanation: "VOC/gas response has increased 36% from baseline. Rate of increase is accelerating — highest 24-hour rate observed this batch. Temperature exceeds optimal threshold. Visual quality score dropped to 51%. Batch is at high deterioration risk.",
    recommendation: "Prioritize for immediate sale or processing. Do not delay further.",
    recommendationCode: "PRIORITIZE_SALE",
  },
];

// ── Batch 002: Tomatoes — Day 7 — VERY HIGH RISK (completed) ─
const BATCH_002_READINGS: SensorReading[] = [
  { id: "sr_002_1", batchId: "batch_002", deviceId: "dev_001", timestamp: daysAgo(10),    temperature: 22.0, humidity: 63.0, vocRaw: 400, vocBaseline: 400, vocChange: 0,     isOfflineSync: false },
  { id: "sr_002_2", batchId: "batch_002", deviceId: "dev_001", timestamp: daysAgo(9),     temperature: 22.6, humidity: 65.0, vocRaw: 428, vocBaseline: 400, vocChange: 7.0,   isOfflineSync: false },
  { id: "sr_002_3", batchId: "batch_002", deviceId: "dev_001", timestamp: daysAgo(8),     temperature: 23.4, humidity: 67.5, vocRaw: 462, vocBaseline: 400, vocChange: 15.5,  isOfflineSync: false },
  { id: "sr_002_4", batchId: "batch_002", deviceId: "dev_001", timestamp: daysAgo(7),     temperature: 24.8, humidity: 70.2, vocRaw: 521, vocBaseline: 400, vocChange: 30.25, isOfflineSync: false },
  { id: "sr_002_5", batchId: "batch_002", deviceId: "dev_001", timestamp: daysAgo(6),     temperature: 26.1, humidity: 74.0, vocRaw: 598, vocBaseline: 400, vocChange: 49.5,  isOfflineSync: false },
  { id: "sr_002_6", batchId: "batch_002", deviceId: "dev_001", timestamp: daysAgo(5),     temperature: 27.5, humidity: 77.3, vocRaw: 671, vocBaseline: 400, vocChange: 67.75, isOfflineSync: false },
  { id: "sr_002_7", batchId: "batch_002", deviceId: "dev_001", timestamp: daysAgo(4),     temperature: 28.9, humidity: 80.1, vocRaw: 748, vocBaseline: 400, vocChange: 87.0,  isOfflineSync: false },
];

const BATCH_002_IMAGES: ImageAssessment[] = [
  { id: "img_002_1", batchId: "batch_002", timestamp: daysAgo(10),    ripenessStage: "fresh",         defectScore: 0.01, visualQualityScore: 96, colorScore: 0.96, shrivelingScore: 0.01, bruisingScore: 0.01, notes: "Firm, bright, excellent condition" },
  { id: "img_002_2", batchId: "batch_002", timestamp: daysAgo(8),     ripenessStage: "ripening",      defectScore: 0.07, visualQualityScore: 80, colorScore: 0.84, shrivelingScore: 0.04, bruisingScore: 0.05, notes: "Colour deepening, aroma developing" },
  { id: "img_002_3", batchId: "batch_002", timestamp: daysAgo(6),     ripenessStage: "overripe",      defectScore: 0.38, visualQualityScore: 45, colorScore: 0.58, shrivelingScore: 0.32, bruisingScore: 0.30, notes: "Soft spots visible, overripe, action needed" },
  { id: "img_002_4", batchId: "batch_002", timestamp: daysAgo(4),     ripenessStage: "deteriorating", defectScore: 0.61, visualQualityScore: 24, colorScore: 0.38, shrivelingScore: 0.55, bruisingScore: 0.50, notes: "Severe deterioration. Batch processed for pulp." },
];

const BATCH_002_PREDICTIONS: AIPrediction[] = [
  { id: "ai_002_1", batchId: "batch_002", timestamp: daysAgo(10), deteriorationStage: "stage_1_fresh",    riskLevel: "LOW",       confidence: 0.96, dominantSignals: ["Excellent visual quality", "VOC stable"],               visualContribution: 0.60, sensorContribution: 0.28, trendContribution: 0.12, explanation: "Tomatoes in excellent condition. All signals nominal.",                                                     recommendation: "Continue monitoring.",                                              recommendationCode: "MONITOR" },
  { id: "ai_002_2", batchId: "batch_002", timestamp: daysAgo(8),  deteriorationStage: "stage_2_early",    riskLevel: "MEDIUM",    confidence: 0.87, dominantSignals: ["VOC +15% from baseline", "Temperature rising"],          visualContribution: 0.42, sensorContribution: 0.40, trendContribution: 0.18, explanation: "Natural ripening underway. VOC response rising faster than expected.",                                      recommendation: "Monitor closely. Consider moving to cooler storage.",                recommendationCode: "MONITOR" },
  { id: "ai_002_3", batchId: "batch_002", timestamp: daysAgo(6),  deteriorationStage: "stage_4_high",     riskLevel: "VERY_HIGH", confidence: 0.95, dominantSignals: ["VOC +49% from baseline", "Visual overripening", "Temp 26.1°C"], visualContribution: 0.38, sensorContribution: 0.44, trendContribution: 0.18, explanation: "Critical deterioration. VOC/gas response 49% above baseline. Visual overripening confirmed.",                 recommendation: "Process this batch immediately — pulp or sell. Do not store further.", recommendationCode: "PROCESS_FIRST" },
  { id: "ai_002_4", batchId: "batch_002", timestamp: daysAgo(4),  deteriorationStage: "stage_5_severe",   riskLevel: "VERY_HIGH", confidence: 0.98, dominantSignals: ["VOC +87% from baseline", "Severe visual deterioration"],  visualContribution: 0.35, sensorContribution: 0.50, trendContribution: 0.15, explanation: "Severe deterioration reached. Tomatoes showing mold indicators. Immediate segregation required.",              recommendation: "Segregate batch. Inspect each unit. Salvage what can be processed.", recommendationCode: "INSPECT_IMMEDIATE" },
];

// ── Batch 003: Tomatoes — Day 1 — LOW RISK (active) ──────────
const BATCH_003_READINGS: SensorReading[] = [
  { id: "sr_003_1", batchId: "batch_003", deviceId: "dev_002", timestamp: daysAgo(1, 8), temperature: 21.5, humidity: 62.0, vocRaw: 395, vocBaseline: 395, vocChange: 0,    isOfflineSync: false },
  { id: "sr_003_2", batchId: "batch_003", deviceId: "dev_002", timestamp: daysAgo(1, 4), temperature: 21.7, humidity: 62.4, vocRaw: 399, vocBaseline: 395, vocChange: 1.01, isOfflineSync: false },
  { id: "sr_003_3", batchId: "batch_003", deviceId: "dev_002", timestamp: daysAgo(0, 8), temperature: 21.9, humidity: 62.8, vocRaw: 403, vocBaseline: 395, vocChange: 2.03, isOfflineSync: false },
  { id: "sr_003_4", batchId: "batch_003", deviceId: "dev_002", timestamp: daysAgo(0, 4), temperature: 22.0, humidity: 63.1, vocRaw: 407, vocBaseline: 395, vocChange: 3.04, isOfflineSync: false },
];

const BATCH_003_IMAGES: ImageAssessment[] = [
  { id: "img_003_1", batchId: "batch_003", timestamp: daysAgo(1), ripenessStage: "fresh", defectScore: 0.02, visualQualityScore: 95, colorScore: 0.94, shrivelingScore: 0.01, bruisingScore: 0.02, notes: "Firm, bright, freshly harvested tomatoes" },
];

const BATCH_003_PREDICTIONS: AIPrediction[] = [
  {
    id: "ai_003_1", batchId: "batch_003", timestamp: daysAgo(0, 4),
    deteriorationStage: "stage_1_fresh", riskLevel: "LOW", confidence: 0.97,
    dominantSignals: ["Visual quality excellent", "VOC stable at +3%", "Temperature within optimal range"],
    visualContribution: 0.58, sensorContribution: 0.28, trendContribution: 0.14,
    explanation: "Tomatoes in excellent condition. All sensor signals within expected ranges. No deterioration indicators detected. Storage temperature and humidity are optimal.",
    recommendation: "Continue normal storage. Schedule next assessment in 24 hours.",
    recommendationCode: "MONITOR",
  },
];

// ── Assembled batch objects ────────────────────────────────────
export const MOCK_BATCHES: BatchWithData[] = [
  {
    id: "batch_001",
    batchId: "NAVYA-BATCH-001",
    cropType: "Tomatoes",
    variety: "Roma",
    quantityKg: 3.2,
    startedAt: daysAgo(3),
    status: "active",
    userId: "user_001",
    deviceId: "dev_001",
    device: MOCK_DEVICES[0],
    updatedAt: daysAgo(0, 2),
    sensorReadings: BATCH_001_READINGS,
    imageAssessments: BATCH_001_IMAGES,
    aiPredictions: BATCH_001_PREDICTIONS,
    daysMonitored: 3,
    latestPrediction: BATCH_001_PREDICTIONS[BATCH_001_PREDICTIONS.length - 1],
    latestSensorReading: BATCH_001_READINGS[BATCH_001_READINGS.length - 1],
  },
  {
    id: "batch_002",
    batchId: "NAVYA-BATCH-002",
    cropType: "Tomatoes",
    variety: "Cherry",
    quantityKg: 2.5,
    startedAt: daysAgo(10),
    status: "completed",
    userId: "user_001",
    deviceId: "dev_001",
    device: MOCK_DEVICES[0],
    updatedAt: daysAgo(4),
    sensorReadings: BATCH_002_READINGS,
    imageAssessments: BATCH_002_IMAGES,
    aiPredictions: BATCH_002_PREDICTIONS,
    daysMonitored: 7,
    latestPrediction: BATCH_002_PREDICTIONS[BATCH_002_PREDICTIONS.length - 1],
    latestSensorReading: BATCH_002_READINGS[BATCH_002_READINGS.length - 1],
  },
  {
    id: "batch_003",
    batchId: "NAVYA-BATCH-003",
    cropType: "Tomatoes",
    variety: "Beefsteak",
    quantityKg: 5.0,
    startedAt: daysAgo(1),
    status: "active",
    userId: "user_001",
    deviceId: "dev_002",
    device: MOCK_DEVICES[1],
    updatedAt: daysAgo(0, 4),
    sensorReadings: BATCH_003_READINGS,
    imageAssessments: BATCH_003_IMAGES,
    aiPredictions: BATCH_003_PREDICTIONS,
    daysMonitored: 1,
    latestPrediction: BATCH_003_PREDICTIONS[0],
    latestSensorReading: BATCH_003_READINGS[BATCH_003_READINGS.length - 1],
  },
];

// ── Deterioration trajectories ────────────────────────────────
export const BATCH_001_TRAJECTORY: DeteriorationDataPoint[] = [
  { day: "Day 1", dayNumber: 1, riskScore: 12, riskLevel: "LOW",    stage: "stage_1_fresh",    vocChange: 0,     temperature: 22.1, humidity: 64.5, timestamp: daysAgo(3) },
  { day: "Day 2", dayNumber: 2, riskScore: 34, riskLevel: "MEDIUM", stage: "stage_2_early",    vocChange: 10.24, temperature: 23.6, humidity: 68.3, timestamp: daysAgo(2) },
  { day: "Day 3", dayNumber: 3, riskScore: 62, riskLevel: "HIGH",   stage: "stage_3_moderate", vocChange: 27.80, temperature: 25.6, humidity: 73.1, timestamp: daysAgo(1) },
  { day: "Now",   dayNumber: 4, riskScore: 78, riskLevel: "HIGH",   stage: "stage_4_high",     vocChange: 36.10, temperature: 26.1, humidity: 74.2, timestamp: daysAgo(0, 2) },
];

export const BATCH_002_TRAJECTORY: DeteriorationDataPoint[] = [
  { day: "Day 1", dayNumber: 1, riskScore: 8,  riskLevel: "LOW",       stage: "stage_1_fresh",    vocChange: 0,     temperature: 22.0, humidity: 63.0, timestamp: daysAgo(10) },
  { day: "Day 2", dayNumber: 2, riskScore: 18, riskLevel: "LOW",       stage: "stage_1_fresh",    vocChange: 7.0,   temperature: 22.6, humidity: 65.0, timestamp: daysAgo(9)  },
  { day: "Day 3", dayNumber: 3, riskScore: 36, riskLevel: "MEDIUM",    stage: "stage_2_early",    vocChange: 15.5,  temperature: 23.4, humidity: 67.5, timestamp: daysAgo(8)  },
  { day: "Day 4", dayNumber: 4, riskScore: 54, riskLevel: "HIGH",      stage: "stage_3_moderate", vocChange: 30.25, temperature: 24.8, humidity: 70.2, timestamp: daysAgo(7)  },
  { day: "Day 5", dayNumber: 5, riskScore: 72, riskLevel: "VERY_HIGH", stage: "stage_4_high",     vocChange: 49.5,  temperature: 26.1, humidity: 74.0, timestamp: daysAgo(6)  },
  { day: "Day 6", dayNumber: 6, riskScore: 85, riskLevel: "VERY_HIGH", stage: "stage_4_high",     vocChange: 67.75, temperature: 27.5, humidity: 77.3, timestamp: daysAgo(5)  },
  { day: "Day 7", dayNumber: 7, riskScore: 94, riskLevel: "VERY_HIGH", stage: "stage_5_severe",   vocChange: 87.0,  temperature: 28.9, humidity: 80.1, timestamp: daysAgo(4)  },
];

export const BATCH_003_TRAJECTORY: DeteriorationDataPoint[] = [
  { day: "Day 1", dayNumber: 1, riskScore: 8,  riskLevel: "LOW", stage: "stage_1_fresh", vocChange: 0,    temperature: 21.5, humidity: 62.0, timestamp: daysAgo(1) },
  { day: "Now",   dayNumber: 2, riskScore: 10, riskLevel: "LOW", stage: "stage_1_fresh", vocChange: 3.04, temperature: 22.0, humidity: 63.1, timestamp: daysAgo(0, 4) },
];

export const TRAJECTORY_MAP: Record<string, DeteriorationDataPoint[]> = {
  batch_001: BATCH_001_TRAJECTORY,
  batch_002: BATCH_002_TRAJECTORY,
  batch_003: BATCH_003_TRAJECTORY,
};
