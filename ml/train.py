"""
NAVYA — Master Training Script
================================
Run this file to train both models in sequence.

Usage:
  cd ml
  python train.py              # full training
  python train.py --fast       # quick smoke test (fewer epochs/estimators)
  python train.py --sensor-only
  python train.py --vision-only

Outputs:
  ml/models/sensor/            — XGBoost risk models
  ml/models/vision/            — EfficientNetB0 quality model
"""

import argparse
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).parent


def run(cmd: list[str], label: str):
    print(f"\n{'=' * 60}")
    print(f"  {label}")
    print("=" * 60)
    result = subprocess.run([sys.executable] + cmd, cwd=ROOT)
    if result.returncode != 0:
        print(f"\n[ERROR] {label} failed with exit code {result.returncode}")
        sys.exit(result.returncode)
    print(f"\n[OK] {label} complete.")


def main():
    parser = argparse.ArgumentParser(description="NAVYA Model Training")
    parser.add_argument("--fast",         action="store_true", help="Quick test run")
    parser.add_argument("--sensor-only",  action="store_true")
    parser.add_argument("--vision-only",  action="store_true")
    # Vision hyperparameters
    parser.add_argument("--batch-size",    type=int, default=32)
    parser.add_argument("--phase1-epochs", type=int, default=5)
    parser.add_argument("--phase2-epochs", type=int, default=15)
    args = parser.parse_args()

    print("\n" + "=" * 60)
    print("  NAVYA — AI Model Training Pipeline")
    print("  Vision · Gas/Sensor · Fusion")
    print("=" * 60)

    # Step 1: Generate sensor dataset
    if not args.vision_only:
        sensor_csv = ROOT / "data" / "datasets" / "sensor_train.csv"
        if not sensor_csv.exists():
            run(["data/generate_sensor_data.py"], "Generating Sensor Dataset")
        else:
            print(f"\nSensor dataset already exists ({sensor_csv}), skipping generation.")

    # Step 2: Generate vision label manifest
    if not args.sensor_only:
        vision_csv = ROOT / "data" / "datasets" / "vision_train.csv"
        if not vision_csv.exists():
            run(["data/generate_vision_data.py"], "Generating Vision Label Manifest")
        else:
            print(f"\nVision manifest already exists ({vision_csv}), skipping generation.")

    # Step 3: Train sensor model
    if not args.vision_only:
        cmd = ["training/train_sensor_model.py"]
        if args.fast:
            cmd.append("--fast")
        run(cmd, "Training Sensor / Gas Model (XGBoost)")

    # Step 4: Train vision model
    if not args.sensor_only:
        cmd = ["training/train_vision_model.py"]
        if args.fast:
            cmd += ["--phase1_epochs", "2", "--phase2_epochs", "3", "--batch_size", "16"]
        else:
            cmd += [
                "--batch_size",    str(args.batch_size),
                "--phase1_epochs", str(args.phase1_epochs),
                "--phase2_epochs", str(args.phase2_epochs),
            ]
        run(cmd, "Training Vision Model (EfficientNetB0)")

    print("\n" + "=" * 60)
    print("  ALL MODELS TRAINED SUCCESSFULLY")
    print("=" * 60)
    print("\nNext steps:")
    print("  1. Start inference server:")
    print("       cd ml && uvicorn api.model_server:app --port 8000 --reload")
    print("\n  2. Test the API:")
    print("       curl http://localhost:8000/health")
    print("\n  3. The Next.js app will auto-call the model server")
    print("     when the ML_SERVER_URL env var is set:")
    print("       ML_SERVER_URL=http://localhost:8000  npm run dev")
    print("\n  4. To run inference manually:")
    print("       python inference/sensor_inference.py")
    print("       python inference/vision_inference.py <image.jpg>")


if __name__ == "__main__":
    main()
