"""
NAVYA — Vision Dataset Generator
==================================
Since real produce images aren't available during development,
this script does two things:

1. Downloads a small open-source produce dataset (Fruits-360 / VegFru subset)
   for transfer learning fine-tuning.

2. Generates a synthetic label CSV that pairs image paths with
   quality annotation ground truth for training the quality head.

The vision model architecture is:
  EfficientNetB0 (ImageNet pretrained)
      └─> GlobalAvgPool
      └─> Dropout(0.3)
      └─> Multi-head output:
            ├─ ripeness_stage    (5-class softmax)
            ├─ defect_score      (sigmoid, 0-1)
            ├─ visual_quality    (sigmoid * 100, regression)
            ├─ color_score       (sigmoid, 0-1)
            ├─ shriveling_score  (sigmoid, 0-1)
            └─ bruising_score    (sigmoid, 0-1)

When real images are available, replace the download step with
your own image folder and update image_dir below.
"""

import os
import json
import random
import shutil
import urllib.request
from pathlib import Path

import numpy as np
import pandas as pd

random.seed(42)
np.random.seed(42)

# ── Configuration ────────────────────────────────────────────────
DATA_DIR = Path(__file__).parent / "datasets" / "vision"
DATA_DIR.mkdir(parents=True, exist_ok=True)

# Ripeness stage → index mapping
RIPENESS_CLASSES = {
    "fresh": 0, "ripening": 1, "ripe": 2, "overripe": 3, "deteriorating": 4
}

CROP_TYPES = [
    "Tomatoes", "Mangoes", "Potatoes", "Bananas",
    "Grapes", "Apples", "Onions", "Oranges", "Spinach"
]


def quality_from_ripeness(ripeness: str, crop: str, noise: float = 0.08) -> dict:
    """
    Derive plausible quality scores from a ripeness stage label.
    These are used as ground-truth annotations when per-image labels
    aren't available.
    """
    stage = RIPENESS_CLASSES[ripeness]

    # Visual quality: decreases monotonically with ripeness
    base_quality = [92, 80, 65, 48, 28][stage]
    visual_quality = round(
        float(np.clip(base_quality + np.random.normal(0, noise * 100), 0, 100)), 1
    )

    # Defect score: near zero when fresh, rises sharply at overripe
    base_defect = [0.02, 0.08, 0.18, 0.32, 0.55][stage]
    defect_score = round(float(np.clip(base_defect + np.random.normal(0, noise), 0, 1)), 3)

    # Color score: peak at ripe stage
    base_color = [0.92, 0.88, 0.82, 0.68, 0.45][stage]
    color_score = round(float(np.clip(base_color + np.random.normal(0, noise), 0, 1)), 3)

    # Shriveling: increases after ripe
    base_shrivel = [0.01, 0.04, 0.10, 0.24, 0.45][stage]
    shriveling_score = round(float(np.clip(base_shrivel + np.random.normal(0, noise * 0.5), 0, 1)), 3)

    # Bruising: varies, higher at overripe/deteriorating
    base_bruise = [0.01, 0.06, 0.14, 0.28, 0.50][stage]
    bruising_score = round(float(np.clip(base_bruise + np.random.normal(0, noise * 0.7), 0, 1)), 3)

    return {
        "ripeness_stage":   ripeness,
        "ripeness_class":   stage,
        "visual_quality":   visual_quality,
        "defect_score":     defect_score,
        "color_score":      color_score,
        "shriveling_score": shriveling_score,
        "bruising_score":   bruising_score,
    }


def try_download_fruits360():
    """
    Attempt to download the Fruits-360 Kaggle dataset.
    Falls back gracefully if network/credentials unavailable.
    Returns True if successful.
    """
    try:
        import subprocess
        result = subprocess.run(
            ["kaggle", "datasets", "download", "-d",
             "moltean/fruits", "--unzip", "-p", str(DATA_DIR / "fruits360")],
            capture_output=True, text=True, timeout=120
        )
        if result.returncode == 0:
            print("Fruits-360 dataset downloaded successfully.")
            return True
        else:
            print(f"Kaggle download failed: {result.stderr.strip()}")
    except Exception as e:
        print(f"Could not download via Kaggle CLI: {e}")
    return False


def build_label_csv_from_folder(image_root: Path) -> pd.DataFrame:
    """
    Walk an image folder, infer ripeness from subfolder name,
    and generate quality labels.
    Expected structure:
        image_root/
            fresh/     *.jpg
            ripening/  *.jpg
            ripe/      *.jpg
            overripe/  *.jpg
            deteriorating/ *.jpg
    """
    records = []
    for ripeness in RIPENESS_CLASSES:
        stage_dir = image_root / ripeness
        if not stage_dir.exists():
            continue
        for img_path in stage_dir.glob("**/*.jpg"):
            crop = random.choice(CROP_TYPES)
            labels = quality_from_ripeness(ripeness, crop)
            records.append({
                "image_path": str(img_path.relative_to(image_root)),
                "crop_type":  crop,
                **labels,
            })
    return pd.DataFrame(records)


def build_synthetic_label_csv(n_samples_per_class: int = 300) -> pd.DataFrame:
    """
    Build a label CSV without real images.
    image_path will be None — during training the DataLoader will skip missing files
    and only train the label prediction head on available images.
    Use this CSV as a reference manifest when you later add real images.
    """
    records = []
    for crop in CROP_TYPES:
        for ripeness in RIPENESS_CLASSES:
            for _ in range(n_samples_per_class):
                labels = quality_from_ripeness(ripeness, crop)
                records.append({
                    "image_path": None,
                    "crop_type":  crop,
                    **labels,
                })

    df = pd.DataFrame(records)
    df = df.sample(frac=1, random_state=42).reset_index(drop=True)
    return df


def split_and_save(df: pd.DataFrame, out_dir: Path):
    n = len(df)
    n_train = int(n * 0.75)
    n_val   = int(n * 0.15)

    train = df.iloc[:n_train]
    val   = df.iloc[n_train:n_train + n_val]
    test  = df.iloc[n_train + n_val:]

    train.to_csv(out_dir / "vision_train.csv", index=False)
    val.to_csv(out_dir / "vision_val.csv",     index=False)
    test.to_csv(out_dir / "vision_test.csv",   index=False)

    print(f"  Train: {len(train):,}  Val: {len(val):,}  Test: {len(test):,}")

    # Class distribution
    dist = df["ripeness_stage"].value_counts().to_dict()
    (out_dir / "class_distribution.json").write_text(json.dumps(dist, indent=2))
    print(f"  Ripeness distribution: {dist}")


if __name__ == "__main__":
    print("=" * 60)
    print("NAVYA Vision Dataset Generator")
    print("=" * 60)

    out_dir = DATA_DIR.parent
    out_dir.mkdir(exist_ok=True)

    # Step 1: Try to get real images
    real_image_root = DATA_DIR / "fruits360" / "fruits-360_dataset"
    got_real_images = False

    if real_image_root.exists():
        print("\nFound existing Fruits-360 dataset, building label CSV ...")
        df = build_label_csv_from_folder(real_image_root)
        got_real_images = True
    else:
        print("\nNo real image dataset found. Attempting download ...")
        got_real_images = try_download_fruits360()
        if got_real_images and real_image_root.exists():
            df = build_label_csv_from_folder(real_image_root)
        else:
            print("\nFalling back to synthetic label manifest.")
            print("Add real images later: place them in:")
            print(f"  {DATA_DIR}/fresh/   {DATA_DIR}/ripening/  etc.")
            df = build_synthetic_label_csv(n_samples_per_class=400)

    print(f"\nTotal label records: {len(df):,}")
    split_and_save(df, out_dir)

    # Step 2: Save class-to-index mapping
    mapping = {
        "ripeness_classes":     {v: k for k, v in RIPENESS_CLASSES.items()},
        "crop_types":           {i: c for i, c in enumerate(CROP_TYPES)},
        "has_real_images":      got_real_images,
        "image_root":           str(DATA_DIR),
        "input_size":           [224, 224],
        "mean":                 [0.485, 0.456, 0.406],
        "std":                  [0.229, 0.224, 0.225],
    }
    (out_dir / "vision_config.json").write_text(json.dumps(mapping, indent=2))
    print(f"\nClass mapping saved to: {out_dir / 'vision_config.json'}")
    print("\nNext step: run  python training/train_vision_model.py")
