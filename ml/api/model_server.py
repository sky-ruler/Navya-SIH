"""
NAVYA — ML Model FastAPI Server
================================
Serves both vision and sensor models over HTTP.
The Next.js API routes call this server instead of returning mock data.

Endpoints:
  POST /predict/sensor        → gas/sensor deterioration prediction
  POST /predict/vision        → image quality assessment
  POST /predict/fusion        → combined sensor + vision → final AI prediction
  GET  /health                → server status + model info

Start server:
  cd ml
  uvicorn api.model_server:app --host 0.0.0.0 --port 8000 --reload

Integration:
  Update src/app/api/ai-predictions/route.ts to call:
  http://localhost:8000/predict/fusion
"""

import sys
import json
import traceback
from pathlib import Path
from typing import Optional

# Add ml/ to path so imports resolve
ROOT = Path(__file__).parent.parent
sys.path.insert(0, str(ROOT))

from fastapi import FastAPI, File, UploadFile, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(
    title="NAVYA AI Model Server",
    version="1.0.0",
    description="Real-time produce deterioration analysis — sensor + vision fusion",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Lazy-load models (avoids import errors if not yet trained) ────
_sensor_predictor = None
_vision_predictor = None


def get_sensor_predictor():
    global _sensor_predictor
    if _sensor_predictor is None:
        from inference.sensor_inference import SensorPredictor
        _sensor_predictor = SensorPredictor()
    return _sensor_predictor


def get_vision_predictor():
    global _vision_predictor
    if _vision_predictor is None:
        from inference.vision_inference import VisionPredictor
        _vision_predictor = VisionPredictor()
    return _vision_predictor


# ── Pydantic schemas ─────────────────────────────────────────────
class SensorReading(BaseModel):
    temperature:   float = Field(..., ge=-10, le=60, description="Celsius")
    humidity:      float = Field(..., ge=0,   le=100, description="%RH")
    voc_raw:       float = Field(..., ge=0,   description="Raw ADC / ppm")
    voc_baseline:  Optional[float] = None
    voc_change:    Optional[float] = 0.0
    day_number:    int   = Field(1, ge=1, le=60)
    hour:          int   = Field(0, ge=0, le=23)
    crop_type:     str   = "Tomatoes"  # NAVYA monitors tomatoes only
    shelf_days:    Optional[int] = None


class FusionRequest(BaseModel):
    sensor:  SensorReading
    batch_id: Optional[str] = None


# ── Helpers ──────────────────────────────────────────────────────
RECOMMENDATION_MAP = {
    ("LOW",       "stage_1_fresh"):    ("MONITOR",           "Continue monitoring. Produce is fresh with stable sensor readings."),
    ("LOW",       "stage_2_early"):    ("MONITOR",           "Early ripening detected. Monitor daily. No action needed yet."),
    ("MEDIUM",    "stage_2_early"):    ("MONITOR",           "Ripening progressing. Increase monitoring to every 12 hours."),
    ("MEDIUM",    "stage_3_moderate"): ("PRIORITIZE_SALE",   "Moderate deterioration. Prioritize sale within 24-48 hours."),
    ("HIGH",      "stage_3_moderate"): ("PRIORITIZE_SALE",   "Significant deterioration. Arrange immediate sale or move to cooler storage."),
    ("HIGH",      "stage_4_high"):     ("PROCESS_FIRST",     "High deterioration. Process or sell within 12 hours."),
    ("VERY_HIGH", "stage_4_high"):     ("INSPECT_IMMEDIATE", "Critical condition. Inspect each unit immediately to prevent total loss."),
    ("VERY_HIGH", "stage_5_severe"):   ("INSPECT_IMMEDIATE", "Severe deterioration. Segregate batch and assess for partial salvage."),
}

def get_recommendation(risk_level: str, stage: str) -> tuple[str, str]:
    key = (risk_level, stage)
    if key in RECOMMENDATION_MAP:
        return RECOMMENDATION_MAP[key]
    # Fallback by risk level only
    fallback = {
        "LOW":       ("MONITOR",           "Conditions stable. Continue normal monitoring."),
        "MEDIUM":    ("PRIORITIZE_SALE",   "Noticeable deterioration. Consider prioritising sale."),
        "HIGH":      ("PROCESS_FIRST",     "Significant risk detected. Take action within 24 hours."),
        "VERY_HIGH": ("INSPECT_IMMEDIATE", "Critical risk. Inspect and act immediately."),
    }
    return fallback.get(risk_level, ("MONITOR", "Continue monitoring."))


def build_explanation(sensor_result: dict, vision_result: Optional[dict] = None) -> str:
    parts = []
    parts.append(
        f"Sensor analysis indicates {sensor_result['risk_level'].lower().replace('_', ' ')} "
        f"risk with condition score {sensor_result['condition_score']}/100."
    )
    for sig in sensor_result.get("dominant_signals", []):
        parts.append(sig + ".")
    if vision_result:
        parts.append(
            f"Visual assessment shows {vision_result['ripeness_stage']} ripeness "
            f"with quality score {vision_result['visual_quality_score']}/100."
        )
        if vision_result.get("defect_score", 0) > 0.2:
            parts.append(f"Visible defects detected (score: {vision_result['defect_score']:.0%}).")
    return " ".join(parts)


def compute_contributions(sensor_result: dict, vision_result: Optional[dict]) -> tuple[float, float, float]:
    sensor_c = sensor_result.get("sensor_contribution", 0.4)
    visual_c = vision_result.get("visual_contribution", 0.0) if vision_result else 0.0
    # Trend contribution from confidence spread in probabilities
    proba = sensor_result.get("raw_probabilities", {})
    trend_c = 1.0 - max(proba.values(), default=1.0) if proba else 0.1

    total = sensor_c + visual_c + trend_c + 1e-9
    return (
        round(visual_c / total, 2),
        round(sensor_c / total, 2),
        round(trend_c / total, 2),
    )


# ── Routes ───────────────────────────────────────────────────────
@app.get("/health")
async def health():
    models = {}
    try:
        get_sensor_predictor()
        models["sensor"] = "loaded"
    except Exception as e:
        models["sensor"] = f"not ready — {str(e)}"

    try:
        get_vision_predictor()
        models["vision"] = "loaded"
    except Exception as e:
        models["vision"] = f"not ready — {str(e)}"

    return {
        "status":  "ok",
        "version": "1.0.0",
        "models":  models,
    }


@app.post("/predict/sensor")
async def predict_sensor(reading: SensorReading):
    try:
        predictor = get_sensor_predictor()
        result = predictor.predict(reading.model_dump())
        return {"ok": True, "prediction": result}
    except FileNotFoundError as e:
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {e}")


@app.post("/predict/vision")
async def predict_vision(image: UploadFile = File(...)):
    if not image.content_type or not image.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Must upload an image file")
    try:
        predictor  = get_vision_predictor()
        img_bytes  = await image.read()
        result     = predictor.predict_from_bytes(img_bytes)
        return {"ok": True, "prediction": result}
    except FileNotFoundError as e:
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Vision inference failed: {e}")


@app.post("/predict/fusion")
async def predict_fusion(
    sensor_data: str,
    image: Optional[UploadFile] = File(None),
):
    """
    Full fusion prediction.
    sensor_data: JSON string of SensorReading fields.
    image:       Optional produce image for visual assessment.

    Returns an AIPrediction-compatible JSON matching the frontend's type.
    """
    try:
        reading_dict = json.loads(sensor_data)
        sensor_input = SensorReading(**reading_dict)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid sensor_data: {e}")

    # Sensor model
    try:
        sensor_predictor = get_sensor_predictor()
        sensor_result    = sensor_predictor.predict(sensor_input.model_dump())
    except FileNotFoundError as e:
        raise HTTPException(status_code=503, detail=str(e))

    # Vision model (optional)
    vision_result = None
    if image and image.filename:
        try:
            vision_predictor = get_vision_predictor()
            img_bytes        = await image.read()
            vision_result    = vision_predictor.predict_from_bytes(img_bytes)
        except Exception:
            pass  # Vision failure doesn't block the response

    # Fuse
    visual_c, sensor_c, trend_c = compute_contributions(sensor_result, vision_result)
    rec_code, rec_text = get_recommendation(
        sensor_result["risk_level"],
        sensor_result["deterioration_stage"]
    )
    explanation = build_explanation(sensor_result, vision_result)

    # Build AIPrediction-compatible response
    ai_prediction = {
        "deteriorationStage":   sensor_result["deterioration_stage"],
        "riskLevel":            sensor_result["risk_level"],
        "riskScore":            sensor_result["risk_score"],
        "conditionScore":       sensor_result["condition_score"],
        "confidence":           sensor_result["confidence"],
        "dominantSignals":      sensor_result["dominant_signals"],
        "visualContribution":   visual_c,
        "sensorContribution":   sensor_c,
        "trendContribution":    trend_c,
        "explanation":          explanation,
        "recommendation":       rec_text,
        "recommendationCode":   rec_code,
        # Vision data if available
        "imageAssessment": vision_result,
    }

    return {"ok": True, "prediction": ai_prediction}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("api.model_server:app", host="0.0.0.0", port=8000, reload=True)
