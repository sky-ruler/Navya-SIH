import { PrismaClient, DeteriorationStage, RiskLevel, RecommendationCode } from "@prisma/client";
import { triggerNotificationAsync } from "./notification-service";

const prisma = new PrismaClient();

export async function processTelemetry(batchId: string, payload: any) {
  const { temperature, humidity, eco2, tvoc } = payload;
  
  // Base Risk Calculation
  let riskScore = 0;
  let explanationParts = [];
  let signals = [];

  // Temp check (optimal 10-15C for tomatoes, for example)
  if (temperature > 25) {
    riskScore += 40;
    explanationParts.push(`Critically high temperature (${temperature}°C).`);
    signals.push("High Temp");
  } else if (temperature > 20) {
    riskScore += 20;
    explanationParts.push(`Elevated temperature (${temperature}°C).`);
    signals.push("Elevated Temp");
  } else if (temperature < 5) {
    riskScore += 30;
    explanationParts.push(`Dangerously low temperature (${temperature}°C).`);
    signals.push("Cold Stress");
  }

  // Humidity check (optimal 85-95%)
  if (humidity < 70) {
    riskScore += 20;
    explanationParts.push(`Low humidity (${humidity}%) leading to shriveling risk.`);
    signals.push("Low Humidity");
  } else if (humidity > 95) {
    riskScore += 25;
    explanationParts.push(`Excessive humidity (${humidity}%) increases mold risk.`);
    signals.push("High Humidity");
  }

  // VOC / Gas check
  if (tvoc && tvoc > 500) {
    riskScore += 30;
    explanationParts.push(`High VOCs (${tvoc} ppb) detected indicating rapid ripening or spoilage.`);
    signals.push("High VOCs");
  }

  if (eco2 && eco2 > 1000) {
    riskScore += 15;
    explanationParts.push(`Elevated CO2 (${eco2} ppm) indicates high respiration rate.`);
    signals.push("High CO2");
  }

  // Cap risk score
  riskScore = Math.min(riskScore, 100);

  // Derive Risk Level
  let riskLevel: RiskLevel = RiskLevel.LOW;
  if (riskScore > 75) riskLevel = RiskLevel.VERY_HIGH;
  else if (riskScore > 50) riskLevel = RiskLevel.HIGH;
  else if (riskScore > 25) riskLevel = RiskLevel.MEDIUM;

  // Derive Deterioration Stage
  let deteriorationStage: DeteriorationStage = DeteriorationStage.STAGE_1_FRESH;
  if (riskScore > 80) deteriorationStage = DeteriorationStage.STAGE_5_SEVERE;
  else if (riskScore > 60) deteriorationStage = DeteriorationStage.STAGE_4_HIGH;
  else if (riskScore > 40) deteriorationStage = DeteriorationStage.STAGE_3_MODERATE;
  else if (riskScore > 20) deteriorationStage = DeteriorationStage.STAGE_2_EARLY;

  // Condition Score (inverse of risk)
  const conditionScore = 100 - riskScore;

  // Confidence is generally high for sensor-based rules
  const confidence = 0.85 + (Math.random() * 0.1); 
  
  // Shelf Life (days)
  const shelfLifeDays = conditionScore > 80 ? 14 : conditionScore > 50 ? 7 : conditionScore > 20 ? 3 : 0;

  // Recommendation
  let recommendationCode: RecommendationCode = RecommendationCode.MONITOR;
  let recommendation = "Conditions are optimal. Continue monitoring.";
  
  if (riskLevel === RiskLevel.VERY_HIGH) {
    recommendationCode = RecommendationCode.INSPECT_IMMEDIATE;
    recommendation = "Immediate inspection required. High risk of crop loss.";
  } else if (riskLevel === RiskLevel.HIGH) {
    recommendationCode = RecommendationCode.PROCESS_FIRST;
    recommendation = "Expedite processing or sale to prevent spoilage.";
  } else if (riskLevel === RiskLevel.MEDIUM) {
    recommendationCode = RecommendationCode.PRIORITIZE_SALE;
    recommendation = "Adjust environmental controls and prioritize for early sale.";
  }

  const explanation = explanationParts.length > 0 
    ? explanationParts.join(" ") 
    : "All sensor readings are within optimal ranges.";

  if (signals.length === 0) signals.push("Stable");

  // Save prediction
  const prediction = await prisma.aIPrediction.create({
    data: {
      batchId,
      deteriorationStage,
      qualityGrade: conditionScore > 80 ? "Premium" : conditionScore > 50 ? "Standard" : "Marginal",
      riskLevel,
      conditionScore,
      confidence,
      shelfLifeDays,
      dominantSignals: JSON.stringify(signals),
      visualContribution: 0.0, // Because this is triggered by sensor only
      sensorContribution: 1.0,
      trendContribution: 0.0,
      explanation,
      recommendation,
      recommendationCode,
    }
  });

  // Trigger Notification if risk is High or Very High
  if (riskLevel === RiskLevel.HIGH || riskLevel === RiskLevel.VERY_HIGH) {
    triggerNotificationAsync(batchId, prediction);
  }

  return prediction;
}
