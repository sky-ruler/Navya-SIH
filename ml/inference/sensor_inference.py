"""
NAVYA — Sensor Model Inference
================================
Loads trained models and predicts deterioration from a sensor reading.

Usage:
    from inference.sensor_inference import SensorPredictor
    predictor = SensorPredictor()
    result = predictor.predict({
        "temperature": 25.6,
        "humidity": 73.1,
        "voc_raw": 524,
        "voc_baseline": 410,
        "voc_change": 27.8,
        "day_number": 3,
        "hour": 0,
        "crop_type": "Tomatoes",
        "shelf_days": 7,
    })
"""

import json
import numpy as np
import joblib
from pathlib import Path

ROOT      = Path(__file__).parent.parent
MODEL_DIR = ROOT / "models" / "sensor"

CROP_IDS = {
    "Tomatoes": 0,
}

SHELF_DAYS = {
    "Tomatoes": 7,
}


class SensorPredictor:
    def __init__(self):
        meta_path = MODEL_DIR / "metadata.json"
        if not meta_path.exists():
            raise FileNotFoundError(
                f"Model not found at {MODEL_DIR}. "
                "Run: python training/train_sensor_model.py"
            )
        self.meta = json.loads(meta_path.read_text())
        self.feat_cols    = self.meta["feature_columns"]
        self.risk_classes = self.meta["risk_classes"]
        self.stage_classes = self.meta["stage_classes"]

        self.score_model = joblib.load(MODEL_DIR / "risk_score_regressor.joblib")
        self.risk_model  = joblib.load(MODEL_DIR / "risk_level_classifier.joblib")
        self.stage_model = joblib.load(MODEL_DIR / "stage_classifier.joblib")
        self.risk_le     = joblib.load(MODEL_DIR / "risk_label_encoder.joblib")
        self.stage_le    = joblib.load(MODEL_DIR / "stage_label_encoder.joblib")

    def _engineer(self, reading: dict) -> np.ndarray:
        crop     = reading.get("crop_type", "Tomatoes")
        crop_id  = CROP_IDS.get(crop, 0)
        shelf    = reading.get("shelf_days") or SHELF_DAYS.get(crop, 7)
        temp     = float(reading["temperature"])
        hum      = float(reading["humidity"])
        voc_raw  = float(reading["voc_raw"])
        voc_base = float(reading.get("voc_baseline") or voc_raw)
        voc_ch   = float(reading.get("voc_change", 0))
        day      = int(reading.get("day_number", 1))
        hour     = int(reading.get("hour", 0))

        # Engineered features (must match training order)
        voc_per_day    = voc_ch / (day + 0.01)
        temp_hum_stress= max(0, temp - 20.0) * hum / 100.0
        shelf_frac     = day / shelf
        voc_norm       = voc_raw / max(voc_base, 1.0)
        hum_excess     = max(0, hum - 80.0)
        temp_excess    = max(0, temp - 24.0)
        combined_stress= (voc_ch / 100.0) * (1 + temp_excess / 10.0) * (1 + hum_excess / 20.0)

        base = [temp, hum, voc_raw, voc_base, voc_ch, day, hour, crop_id, shelf]
        eng  = [voc_per_day, temp_hum_stress, shelf_frac, voc_norm,
                hum_excess, temp_excess, combined_stress]
        full = base + eng

        # Filter to the features the model was trained on
        feat_map = dict(zip(
            ["temperature","humidity","voc_raw","voc_baseline","voc_change",
             "day_number","hour","crop_type_id","shelf_days",
             "voc_per_day","temp_hum_stress","shelf_frac","voc_norm",
             "hum_excess","temp_excess","combined_stress"],
            full
        ))
        return np.array([feat_map.get(c, 0.0) for c in self.feat_cols]).reshape(1, -1)

    def predict(self, reading: dict) -> dict:
        X = self._engineer(reading)

        risk_score = float(np.clip(self.score_model.predict(X)[0], 0, 100))
        risk_idx   = int(self.risk_model.predict(X)[0])
        stage_idx  = int(self.stage_model.predict(X)[0])
        risk_proba = self.risk_model.predict_proba(X)[0]

        risk_level         = self.risk_classes[risk_idx]
        deterioration_stage = self.stage_classes[stage_idx]
        condition_score    = round(max(0, 100 - risk_score), 1)
        confidence         = round(float(risk_proba.max()), 3)

        # Sensor contribution heuristic
        voc_ch  = float(reading.get("voc_change", 0))
        temp    = float(reading["temperature"])
        hum     = float(reading["humidity"])
        voc_sig  = min(voc_ch / 80.0, 1.0)
        temp_sig = max(0, temp - 22.0) / 10.0
        hum_sig  = max(0, hum  - 70.0) / 30.0
        total_sig = voc_sig + temp_sig + hum_sig + 0.01
        sensor_contribution = round(min(voc_sig / total_sig, 1.0), 2)

        dominant_signals = []
        if voc_ch > 20:  dominant_signals.append(f"VOC elevated +{voc_ch:.1f}%")
        if temp > 25:    dominant_signals.append(f"Temperature high {temp:.1f}°C")
        if hum > 78:     dominant_signals.append(f"Humidity elevated {hum:.0f}%")
        if not dominant_signals: dominant_signals = ["All sensor signals within range"]

        return {
            "risk_score":          round(risk_score, 1),
            "condition_score":     condition_score,
            "risk_level":          risk_level,
            "deterioration_stage": deterioration_stage,
            "confidence":          confidence,
            "sensor_contribution": sensor_contribution,
            "dominant_signals":    dominant_signals,
            "raw_probabilities":   {
                cls: round(float(p), 3)
                for cls, p in zip(self.risk_classes, risk_proba)
            },
        }


if __name__ == "__main__":
    predictor = SensorPredictor()

    # Demo reading matching mock data
    test_readings = [
        {"temperature": 22.1, "humidity": 64.5, "voc_raw": 410, "voc_baseline": 410,
         "voc_change": 0.0,  "day_number": 1, "hour": 0, "crop_type": "Tomatoes"},
        {"temperature": 25.6, "humidity": 73.1, "voc_raw": 524, "voc_baseline": 410,
         "voc_change": 27.8, "day_number": 3, "hour": 0, "crop_type": "Tomatoes"},
        {"temperature": 28.5, "humidity": 82.0, "voc_raw": 680, "voc_baseline": 320,
         "voc_change": 72.0, "day_number": 6, "hour": 0, "crop_type": "Mangoes"},
    ]

    print("Sensor Model — Demo Predictions\n" + "=" * 50)
    for i, r in enumerate(test_readings, 1):
        res = predictor.predict(r)
        print(f"\nReading {i} ({r['crop_type']}, Day {r['day_number']}):")
        print(f"  Condition Score:     {res['condition_score']}/100")
        print(f"  Risk Level:          {res['risk_level']}  (score: {res['risk_score']})")
        print(f"  Stage:               {res['deterioration_stage']}")
        print(f"  Confidence:          {res['confidence']:.1%}")
        print(f"  Dominant Signals:    {res['dominant_signals']}")
