// NAVYA Type Definitions

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH" | "VERY_HIGH";

export type DeteriorationStage =
  | "stage_1_fresh"
  | "stage_2_early"
  | "stage_3_moderate"
  | "stage_4_high"
  | "stage_5_severe";

export type BatchStatus = "active" | "completed" | "discarded";

export type RipenessStage =
  | "fresh"
  | "ripening"
  | "ripe"
  | "overripe"
  | "deteriorating";

export type RecommendationCode =
  | "MONITOR"
  | "PRIORITIZE_SALE"
  | "MOVE_STORAGE"
  | "PROCESS_FIRST"
  | "INSPECT_IMMEDIATE";

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

export interface Device {
  id: string;
  deviceId: string;
  name: string;
  location?: string;
  firmwareVersion?: string;
  isOnline: boolean;
  lastSeen?: string;
  batteryLevel?: number;
  userId: string;
  createdAt: string;
}

export interface Batch {
  id: string;
  batchId: string;
  cropType: string;
  variety?: string;
  quantityKg: number;
  startedAt: string;
  status: BatchStatus;
  userId: string;
  deviceId: string;
  device?: Device;
  updatedAt: string;
}

export interface SensorReading {
  id: string;
  batchId: string;
  deviceId: string;
  timestamp: string;
  temperature: number; // Celsius
  humidity: number; // %RH
  vocRaw: number; // raw VOC/gas sensor value
  vocBaseline?: number; // baseline at batch start
  vocChange?: number; // % change from baseline
  weightKg?: number;
  isOfflineSync: boolean;
}

export interface ImageAssessment {
  id: string;
  batchId: string;
  timestamp: string;
  imagePath?: string;
  ripenessStage: RipenessStage;
  defectScore: number; // 0-1
  visualQualityScore: number; // 0-100
  colorScore: number; // 0-1
  shrivelingScore: number; // 0-1
  bruisingScore: number; // 0-1
  notes?: string;
}

export interface AIPrediction {
  id: string;
  batchId: string;
  timestamp: string;
  deteriorationStage: DeteriorationStage;
  riskLevel: RiskLevel;
  confidence: number; // 0-1
  dominantSignals: string[]; // JSON array of signals
  visualContribution: number; // 0-1
  sensorContribution: number; // 0-1
  trendContribution: number; // 0-1
  explanation: string;
  recommendation: string;
  recommendationCode: RecommendationCode;
}

export interface BatchWithData extends Batch {
  sensorReadings: SensorReading[];
  imageAssessments: ImageAssessment[];
  aiPredictions: AIPrediction[];
  device?: Device;
  daysMonitored?: number;
  latestPrediction?: AIPrediction;
  latestSensorReading?: SensorReading;
  latestRisk?: RiskLevel | null;
  latestStage?: DeteriorationStage | null;
}

export interface DeteriorationDataPoint {
  day: string;
  dayNumber: number;
  riskScore: number;
  riskLevel: RiskLevel;
  stage: DeteriorationStage;
  vocChange?: number;
  temperature?: number;
  humidity?: number;
  timestamp: string;
}

export const RISK_COLORS: Record<RiskLevel, string> = {
  LOW: "#2ECC71",
  MEDIUM: "#F5A623",
  HIGH: "#FF7B00",
  VERY_HIGH: "#FF4444",
};

export const RISK_SCORE: Record<RiskLevel, number> = {
  LOW: 18,
  MEDIUM: 38,
  HIGH: 62,
  VERY_HIGH: 85,
};

export const STAGE_LABELS: Record<DeteriorationStage, string> = {
  stage_1_fresh: "Fresh",
  stage_2_early: "Early Ripening",
  stage_3_moderate: "Moderate",
  stage_4_high: "High Risk",
  stage_5_severe: "Severe",
};

export const RECOMMENDATION_LABELS: Record<RecommendationCode, string> = {
  MONITOR: "Continue Monitoring",
  PRIORITIZE_SALE: "Prioritize for Sale",
  MOVE_STORAGE: "Move to Better Storage",
  PROCESS_FIRST: "Process First",
  INSPECT_IMMEDIATE: "Inspect Immediately",
};
