"""
NAVYA — Synthetic Sensor Dataset Generator
==========================================
Generates training data for the gas/sensor deterioration model.

Each sample represents one sensor reading with:
  - temperature, humidity, voc_raw, voc_baseline, voc_change
  - day_number, crop_type_id
  - Labels: risk_score (0-100), risk_level, deterioration_stage

Deterioration physics modelled:
  - VOC compounds (ethylene, CO2, esters) rise as produce respires
  - Temperature accelerates respiration exponentially (Q10 rule)
  - Humidity affects surface moisture loss and microbial growth
  - Crop type sets baseline sensitivity
"""

import os
import random
import numpy as np
import pandas as pd
from pathlib import Path

# ── Reproducibility ─────────────────────────────────────────────
random.seed(42)
np.random.seed(42)

# ── Crop profiles ────────────────────────────────────────────────
# Each crop has different baseline VOC, temperature sensitivity, and shelf life
CROP_PROFILES = {
    "Tomatoes":  {"id": 0, "voc_base_range": (380, 430), "temp_sensitivity": 1.10, "shelf_days": 7,  "humidity_opt": 65},
    "Mangoes":   {"id": 1, "voc_base_range": (320, 370), "temp_sensitivity": 1.15, "shelf_days": 6,  "humidity_opt": 70},
    "Potatoes":  {"id": 2, "voc_base_range": (280, 310), "temp_sensitivity": 1.05, "shelf_days": 14, "humidity_opt": 75},
    "Onions":    {"id": 3, "voc_base_range": (250, 290), "temp_sensitivity": 1.03, "shelf_days": 21, "humidity_opt": 60},
    "Bananas":   {"id": 4, "voc_base_range": (300, 340), "temp_sensitivity": 1.18, "shelf_days": 5,  "humidity_opt": 68},
    "Grapes":    {"id": 5, "voc_base_range": (350, 390), "temp_sensitivity": 1.08, "shelf_days": 8,  "humidity_opt": 72},
    "Apples":    {"id": 6, "voc_base_range": (290, 330), "temp_sensitivity": 1.06, "shelf_days": 10, "humidity_opt": 70},
    "Oranges":   {"id": 7, "voc_base_range": (260, 300), "temp_sensitivity": 1.07, "shelf_days": 10, "humidity_opt": 65},
    "Spinach":   {"id": 8, "voc_base_range": (420, 470), "temp_sensitivity": 1.20, "shelf_days": 3,  "humidity_opt": 80},
}

# ── Deterioration thresholds ─────────────────────────────────────
def compute_risk_score(voc_change: float, temperature: float, humidity: float, day_num: int, shelf_days: int) -> float:
    """
    Physics-informed risk score (0-100, lower is better condition).
    Combines VOC signal, temperature stress, humidity stress, and time.
    """
    # VOC contribution (primary signal — 45%)
    voc_score = min(voc_change / 100.0, 1.0) * 45.0

    # Temperature stress above 22°C (25%)
    temp_excess = max(0.0, temperature - 22.0)
    temp_score = min(temp_excess / 10.0, 1.0) * 25.0

    # Humidity stress above optimum (15%)
    # Both too high and too low are bad
    hum_excess = max(0.0, humidity - 80.0) + max(0.0, 50.0 - humidity)
    hum_score = min(hum_excess / 30.0, 1.0) * 15.0

    # Time pressure — fraction of shelf life elapsed (15%)
    time_score = min(day_num / shelf_days, 1.0) * 15.0

    base = voc_score + temp_score + hum_score + time_score

    # Interaction: high temp + high humidity → mold acceleration
    if temperature > 26 and humidity > 75:
        base *= 1.12

    return round(min(base, 100.0), 2)


def score_to_risk_level(score: float) -> str:
    if score < 25:   return "LOW"
    if score < 50:   return "MEDIUM"
    if score < 72:   return "HIGH"
    return "VERY_HIGH"


def score_to_stage(score: float) -> str:
    if score < 20:   return "stage_1_fresh"
    if score < 38:   return "stage_2_early"
    if score < 58:   return "stage_3_moderate"
    if score < 78:   return "stage_4_high"
    return "stage_5_severe"


def simulate_batch(crop_name: str, profile: dict, n_days: int) -> list[dict]:
    """Simulate one batch of sensor readings over n_days."""
    voc_baseline = random.uniform(*profile["voc_base_range"])
    # Storage temp follows a realistic pattern: cool start, slight drift
    start_temp = random.uniform(18.0, 24.0)
    # Humidity starts near optimal, may drift
    start_hum = profile["humidity_opt"] + random.uniform(-8, 8)

    readings = []
    for day in range(1, n_days + 1):
        # 3-4 readings per day (every 6-8 hours)
        for hour_offset in [0, 6, 12, 18]:
            frac_day = day - 1 + hour_offset / 24.0

            # Temperature: slight upward drift in poor storage
            storage_quality = random.uniform(0.5, 1.0)  # 1.0 = perfect cold chain
            temp_drift = (frac_day * 0.15) / storage_quality
            temperature = start_temp + temp_drift + np.random.normal(0, 0.3)
            temperature = round(max(15.0, min(32.0, temperature)), 1)

            # Humidity: gradual drift upward as produce respires
            hum_drift = frac_day * 0.4
            humidity = start_hum + hum_drift + np.random.normal(0, 0.8)
            humidity = round(max(45.0, min(95.0, humidity)), 1)

            # VOC: follows sigmoidal deterioration curve
            # Q10 temperature acceleration
            q10_factor = profile["temp_sensitivity"] ** ((temperature - 20.0) / 10.0)
            # Day fraction scaled to shelf life
            t_norm = frac_day / profile["shelf_days"]
            # Sigmoidal VOC rise: slow start, rapid middle, plateau
            sigmoid = 1.0 / (1.0 + np.exp(-8.0 * (t_norm - 0.4)))
            voc_change = sigmoid * 85.0 * q10_factor
            voc_change = round(max(0.0, voc_change + np.random.normal(0, 1.5)), 2)
            voc_raw = round(voc_baseline * (1 + voc_change / 100.0) + np.random.normal(0, 3), 0)

            risk_score = compute_risk_score(
                voc_change, temperature, humidity, day, profile["shelf_days"]
            )

            readings.append({
                "crop_type":          crop_name,
                "crop_type_id":       profile["id"],
                "day_number":         day,
                "hour":               hour_offset,
                "temperature":        temperature,
                "humidity":           humidity,
                "voc_raw":            voc_raw,
                "voc_baseline":       round(voc_baseline, 1),
                "voc_change":         voc_change,
                "shelf_days":         profile["shelf_days"],
                "storage_quality":    round(storage_quality, 2),
                # Labels
                "risk_score":         risk_score,
                "risk_level":         score_to_risk_level(risk_score),
                "deterioration_stage":score_to_stage(risk_score),
            })

    return readings


def generate_dataset(n_batches_per_crop: int = 120) -> pd.DataFrame:
    all_records = []
    total = len(CROP_PROFILES) * n_batches_per_crop
    print(f"Generating {total} batches ({total * 16} readings approx) ...")

    for crop_name, profile in CROP_PROFILES.items():
        for b in range(n_batches_per_crop):
            # Vary batch duration: 1 day to full shelf life
            n_days = random.randint(1, profile["shelf_days"])
            records = simulate_batch(crop_name, profile, n_days)
            # Assign a batch id
            batch_id = f"{crop_name[:3].upper()}-{b:04d}"
            for r in records:
                r["batch_id"] = batch_id
            all_records.extend(records)

    df = pd.DataFrame(all_records)
    return df


if __name__ == "__main__":
    out_dir = Path(__file__).parent / "datasets"
    out_dir.mkdir(exist_ok=True)

    df = generate_dataset(n_batches_per_crop=200)
    print(f"\nGenerated {len(df):,} sensor readings")
    print(f"Risk level distribution:\n{df['risk_level'].value_counts()}")
    print(f"Stage distribution:\n{df['deterioration_stage'].value_counts()}")

    # Save
    train_frac = 0.80
    val_frac   = 0.10
    # Shuffle at batch level (not reading level) to prevent leakage
    batches = df["batch_id"].unique()
    np.random.shuffle(batches)
    n_train = int(len(batches) * train_frac)
    n_val   = int(len(batches) * val_frac)

    train_batches = batches[:n_train]
    val_batches   = batches[n_train:n_train + n_val]
    test_batches  = batches[n_train + n_val:]

    train_df = df[df["batch_id"].isin(train_batches)]
    val_df   = df[df["batch_id"].isin(val_batches)]
    test_df  = df[df["batch_id"].isin(test_batches)]

    train_df.to_csv(out_dir / "sensor_train.csv", index=False)
    val_df.to_csv(out_dir / "sensor_val.csv",   index=False)
    test_df.to_csv(out_dir / "sensor_test.csv",  index=False)

    print(f"\nSaved splits:")
    print(f"  Train: {len(train_df):,} readings ({len(train_batches)} batches)")
    print(f"  Val:   {len(val_df):,} readings ({len(val_batches)} batches)")
    print(f"  Test:  {len(test_df):,} readings ({len(test_batches)} batches)")
    print(f"\nFiles saved to: {out_dir}")
