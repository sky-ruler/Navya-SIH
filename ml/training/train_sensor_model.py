"""
NAVYA — Gas/Sensor Deterioration Model Training
================================================
Model: XGBoost + Random Forest ensemble for tabular sensor data.

Inputs (per reading):
  temperature, humidity, voc_raw, voc_baseline, voc_change,
  day_number, hour, crop_type_id, shelf_days

Outputs:
  1. risk_score        (regression,  0-100)
  2. risk_level        (4-class:     LOW / MEDIUM / HIGH / VERY_HIGH)
  3. deterioration_stage (5-class:   stage_1..5)

Training pipeline:
  1. Load synthetic CSV data
  2. Feature engineering (VOC acceleration, temp×humidity interaction)
  3. Train regressor  → risk_score
  4. Train classifiers → risk_level, stage
  5. Evaluate on held-out test set
  6. Export models to ml/models/sensor/
"""

import os
import json
import time
import argparse
from pathlib import Path

import numpy as np
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import seaborn as sns

from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor, GradientBoostingClassifier
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.metrics import (
    classification_report, confusion_matrix,
    mean_absolute_error, r2_score, accuracy_score
)
from sklearn.model_selection import cross_val_score
import joblib

try:
    import xgboost as xgb
    HAS_XGB = True
except ImportError:
    HAS_XGB = False
    print("XGBoost not installed — using GradientBoosting only.")

# ── Paths ────────────────────────────────────────────────────────
ROOT     = Path(__file__).parent.parent
DATA_DIR = ROOT / "data" / "datasets"
MODEL_DIR = ROOT / "models" / "sensor"
MODEL_DIR.mkdir(parents=True, exist_ok=True)

# ── Feature columns ──────────────────────────────────────────────
BASE_FEATURES = [
    "temperature", "humidity",
    "voc_raw", "voc_baseline", "voc_change",
    "day_number", "hour",
    "crop_type_id", "shelf_days",
]

RISK_LEVELS = ["LOW", "MEDIUM", "HIGH", "VERY_HIGH"]
STAGE_LABELS = [
    "stage_1_fresh", "stage_2_early", "stage_3_moderate",
    "stage_4_high", "stage_5_severe"
]


# ── Feature engineering ──────────────────────────────────────────
def engineer_features(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()

    # VOC acceleration: rate of change per day
    df["voc_per_day"] = df["voc_change"] / (df["day_number"] + 0.01)

    # Temperature × humidity stress index
    df["temp_hum_stress"] = (df["temperature"] - 20.0).clip(0) * df["humidity"] / 100.0

    # Time fraction: how much of shelf life has elapsed
    df["shelf_frac"] = df["day_number"] / df["shelf_days"]

    # VOC deviation from expected baseline (normalised)
    df["voc_norm"] = df["voc_raw"] / df["voc_baseline"]

    # Humidity excess above 80% (mould risk)
    df["hum_excess"] = (df["humidity"] - 80.0).clip(0)

    # Temperature excess above 24°C
    df["temp_excess"] = (df["temperature"] - 24.0).clip(0)

    # Combined stress: VOC × temperature × humidity
    df["combined_stress"] = (
        (df["voc_change"] / 100.0) *
        (1 + df["temp_excess"] / 10.0) *
        (1 + df["hum_excess"] / 20.0)
    )

    return df


def get_all_features(df: pd.DataFrame) -> list[str]:
    engineer_features(df)  # just to get column names
    extra = ["voc_per_day", "temp_hum_stress", "shelf_frac", "voc_norm",
             "hum_excess", "temp_excess", "combined_stress"]
    return BASE_FEATURES + extra


# ── Load data ────────────────────────────────────────────────────
def load_data():
    if not (DATA_DIR / "sensor_train.csv").exists():
        print("Training data not found. Generating now ...")
        import subprocess, sys
        subprocess.run([sys.executable,
                        str(ROOT / "data" / "generate_sensor_data.py")], check=True)

    train = pd.read_csv(DATA_DIR / "sensor_train.csv")
    val   = pd.read_csv(DATA_DIR / "sensor_val.csv")
    test  = pd.read_csv(DATA_DIR / "sensor_test.csv")

    for df in [train, val, test]:
        df.dropna(subset=BASE_FEATURES, inplace=True)

    return train, val, test


# ── Train ────────────────────────────────────────────────────────
def train(args):
    print("\n" + "=" * 60)
    print("NAVYA Sensor Model Training")
    print("=" * 60)

    # 1. Load
    train_df, val_df, test_df = load_data()
    all_feats = get_all_features(train_df)

    for df in [train_df, val_df, test_df]:
        df_e = engineer_features(df)
        df[df_e.columns] = df_e

    # Fill any new cols that might be missing
    feat_cols = [f for f in all_feats if f in train_df.columns]
    print(f"\nFeatures used: {feat_cols}")

    X_train = train_df[feat_cols].values
    X_val   = val_df[feat_cols].values
    X_test  = test_df[feat_cols].values

    # Label encoders
    risk_le  = LabelEncoder().fit(RISK_LEVELS)
    stage_le = LabelEncoder().fit(STAGE_LABELS)

    y_train_score = train_df["risk_score"].values
    y_val_score   = val_df["risk_score"].values
    y_test_score  = test_df["risk_score"].values

    y_train_risk  = risk_le.transform(train_df["risk_level"])
    y_val_risk    = risk_le.transform(val_df["risk_level"])
    y_test_risk   = risk_le.transform(test_df["risk_level"])

    y_train_stage = stage_le.transform(train_df["deterioration_stage"])
    y_val_stage   = stage_le.transform(val_df["deterioration_stage"])
    y_test_stage  = stage_le.transform(test_df["deterioration_stage"])

    print(f"\nDataset sizes — Train: {len(X_train):,}  Val: {len(X_val):,}  Test: {len(X_test):,}")

    results = {}

    # ── 2. Risk Score Regressor ─────────────────────────────────
    print("\n[1/3] Training risk_score regressor ...")
    t0 = time.time()

    if HAS_XGB:
        score_model = xgb.XGBRegressor(
            n_estimators=400, max_depth=7, learning_rate=0.05,
            subsample=0.8, colsample_bytree=0.8,
            min_child_weight=3, reg_alpha=0.1, reg_lambda=1.0,
            n_jobs=-1, random_state=42, verbosity=0
        )
    else:
        score_model = RandomForestRegressor(
            n_estimators=300, max_depth=12, min_samples_leaf=4,
            n_jobs=-1, random_state=42
        )

    score_model.fit(X_train, y_train_score,
                    eval_set=[(X_val, y_val_score)] if HAS_XGB else None,
                    verbose=False if HAS_XGB else None)

    pred_score = score_model.predict(X_test)
    mae  = mean_absolute_error(y_test_score, pred_score)
    r2   = r2_score(y_test_score, pred_score)
    results["score_mae"] = round(mae, 3)
    results["score_r2"]  = round(r2, 4)
    print(f"  MAE = {mae:.2f}  |  R² = {r2:.4f}  |  {time.time()-t0:.1f}s")

    # ── 3. Risk Level Classifier ────────────────────────────────
    print("\n[2/3] Training risk_level classifier ...")
    t0 = time.time()

    if HAS_XGB:
        risk_model = xgb.XGBClassifier(
            n_estimators=300, max_depth=6, learning_rate=0.08,
            subsample=0.8, colsample_bytree=0.8,
            n_jobs=-1, random_state=42, verbosity=0
        )
    else:
        risk_model = GradientBoostingClassifier(
            n_estimators=200, max_depth=5, learning_rate=0.1,
            subsample=0.8, random_state=42
        )

    risk_model.fit(X_train, y_train_risk)
    pred_risk = risk_model.predict(X_test)
    acc_risk  = accuracy_score(y_test_risk, pred_risk)
    results["risk_accuracy"] = round(acc_risk, 4)
    print(f"  Accuracy = {acc_risk:.4f}  |  {time.time()-t0:.1f}s")
    print(classification_report(
        y_test_risk, pred_risk,
        labels=list(range(len(risk_le.classes_))),
        target_names=risk_le.classes_, zero_division=0
    ))

    # ── 4. Deterioration Stage Classifier ──────────────────────
    print("\n[3/3] Training deterioration_stage classifier ...")
    t0 = time.time()

    if HAS_XGB:
        stage_model = xgb.XGBClassifier(
            n_estimators=300, max_depth=6, learning_rate=0.08,
            subsample=0.8, colsample_bytree=0.8,
            n_jobs=-1, random_state=42, verbosity=0
        )
    else:
        stage_model = RandomForestClassifier(
            n_estimators=300, max_depth=12, min_samples_leaf=3,
            n_jobs=-1, random_state=42
        )

    stage_model.fit(X_train, y_train_stage)
    pred_stage = stage_model.predict(X_test)
    acc_stage  = accuracy_score(y_test_stage, pred_stage)
    results["stage_accuracy"] = round(acc_stage, 4)
    print(f"  Accuracy = {acc_stage:.4f}  |  {time.time()-t0:.1f}s")
    print(classification_report(
        y_test_stage, pred_stage,
        labels=list(range(len(stage_le.classes_))),
        target_names=stage_le.classes_, zero_division=0
    ))

    # ── 5. Feature Importance ───────────────────────────────────
    print("\nFeature importance (risk_score model):")
    if HAS_XGB:
        importances = score_model.feature_importances_
    else:
        importances = score_model.feature_importances_
    fi = sorted(zip(feat_cols, importances), key=lambda x: x[1], reverse=True)
    for fname, imp in fi[:10]:
        bar = "█" * int(imp * 60)
        print(f"  {fname:<22}  {imp:.4f}  {bar}")

    # ── 6. Save models ──────────────────────────────────────────
    print(f"\nSaving models to {MODEL_DIR} ...")
    joblib.dump(score_model,  MODEL_DIR / "risk_score_regressor.joblib")
    joblib.dump(risk_model,   MODEL_DIR / "risk_level_classifier.joblib")
    joblib.dump(stage_model,  MODEL_DIR / "stage_classifier.joblib")
    joblib.dump(risk_le,      MODEL_DIR / "risk_label_encoder.joblib")
    joblib.dump(stage_le,     MODEL_DIR / "stage_label_encoder.joblib")

    # Save feature list + metadata
    meta = {
        "feature_columns":   feat_cols,
        "risk_classes":      list(risk_le.classes_),
        "stage_classes":     list(stage_le.classes_),
        "model_type":        "XGBoost" if HAS_XGB else "GradientBoosting/RF",
        "metrics":           results,
    }
    (MODEL_DIR / "metadata.json").write_text(json.dumps(meta, indent=2))

    # ── 7. Plot confusion matrix ────────────────────────────────
    fig, axes = plt.subplots(1, 2, figsize=(14, 5))
    for ax, (pred, true, le, title) in zip(axes, [
        (pred_risk,  y_test_risk,  risk_le,  "Risk Level"),
        (pred_stage, y_test_stage, stage_le, "Deterioration Stage"),
    ]):
        cm = confusion_matrix(true, pred)
        sns.heatmap(cm, annot=True, fmt="d", cmap="Greens", ax=ax,
                    xticklabels=le.classes_, yticklabels=le.classes_)
        ax.set_title(f"{title} — Confusion Matrix", fontsize=13)
        ax.set_xlabel("Predicted"); ax.set_ylabel("Actual")
        ax.tick_params(axis="x", rotation=30)
    plt.tight_layout()
    plt.savefig(MODEL_DIR / "confusion_matrices.png", dpi=120)
    print("Confusion matrices saved.")

    print("\n" + "=" * 60)
    print("SENSOR MODEL TRAINING COMPLETE")
    print("=" * 60)
    for k, v in results.items():
        print(f"  {k}: {v}")
    print(f"\nAll artifacts in: {MODEL_DIR}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--fast", action="store_true", help="Fewer estimators for quick test")
    args = parser.parse_args()
    train(args)
