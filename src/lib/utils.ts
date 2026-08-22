import type { RiskLevel, DeteriorationStage } from "./types";

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

export function formatDateShort(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
  });
}

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export const RISK_COLOR: Record<RiskLevel, string> = {
  LOW:       "#27AE60",
  MEDIUM:    "#F39C12",
  HIGH:      "#E74C3C",
  VERY_HIGH: "#E74C3C",
};

export const RISK_BG: Record<RiskLevel, string> = {
  LOW:       "rgba(39,174,96,0.12)",
  MEDIUM:    "rgba(243,156,18,0.12)",
  HIGH:      "rgba(231,76,60,0.12)",
  VERY_HIGH: "rgba(231,76,60,0.12)",
};

export const RISK_BORDER: Record<RiskLevel, string> = {
  LOW:       "rgba(39,174,96,0.3)",
  MEDIUM:    "rgba(243,156,18,0.3)",
  HIGH:      "rgba(231,76,60,0.3)",
  VERY_HIGH: "rgba(231,76,60,0.3)",
};

export const RISK_LABEL: Record<RiskLevel, string> = {
  LOW:       "Stable",
  MEDIUM:    "Monitor",
  HIGH:      "Action Required",
  VERY_HIGH: "Action Required",
};

export const RISK_EMOJI: Record<RiskLevel, string> = {
  LOW:       "🟢",
  MEDIUM:    "🟠",
  HIGH:      "🔴",
  VERY_HIGH: "🔴",
};

export const STAGE_LABEL: Record<DeteriorationStage, string> = {
  stage_1_fresh:    "Fresh",
  stage_2_early:    "Early Ripening",
  stage_3_moderate: "Moderate",
  stage_4_high:     "High Deterioration",
  stage_5_severe:   "Severe",
};

export function riskToScore(risk: RiskLevel): number {
  return { LOW: 84, MEDIUM: 61, HIGH: 32, VERY_HIGH: 14 }[risk];
}

export function scoreToRisk(score: number): RiskLevel {
  if (score >= 70) return "LOW";
  if (score >= 45) return "MEDIUM";
  if (score >= 20) return "HIGH";
  return "VERY_HIGH";
}

export function scoreColor(score: number): string {
  if (score >= 70) return "#27AE60";
  if (score >= 45) return "#F39C12";
  return "#E74C3C";
}

export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(" ");
}

export const PRODUCE_EMOJI: Record<string, string> = {
  Tomatoes: "🍅",
  Mangoes:  "🥭",
  Potatoes: "🥔",
  Onions:   "🧅",
  Bananas:  "🍌",
  Grapes:   "🍇",
  Apples:   "🍎",
  default:  "🌿",
};

export function getProduceEmoji(cropType: string): string {
  return PRODUCE_EMOJI[cropType] ?? PRODUCE_EMOJI.default;
}
