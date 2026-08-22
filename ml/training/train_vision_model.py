"""
NAVYA — Vision Quality Model Training
=======================================
Architecture: EfficientNetB0 (ImageNet pretrained) → multi-head output

Outputs per image:
  - ripeness_stage     (5-class classification)
  - visual_quality     (regression, 0-100)
  - defect_score       (regression, 0-1)
  - color_score        (regression, 0-1)
  - shriveling_score   (regression, 0-1)
  - bruising_score     (regression, 0-1)

Training strategy:
  Phase 1 — Freeze backbone, train heads only (5 epochs, fast convergence)
  Phase 2 — Unfreeze last 2 blocks, fine-tune end-to-end (15 epochs)

Loss:
  total_loss = CrossEntropy(ripeness) + 0.5 * MSE(quality) + 0.3 * MSE(defect, ...)
"""

import os
import json
import argparse
import time
from pathlib import Path

import numpy as np
import pandas as pd

import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import Dataset, DataLoader
from torchvision import transforms

try:
    import timm
    HAS_TIMM = True
except ImportError:
    HAS_TIMM = False
    print("timm not installed — using torchvision EfficientNet fallback.")
    from torchvision.models import efficientnet_b0, EfficientNet_B0_Weights

try:
    from PIL import Image
    HAS_PIL = True
except ImportError:
    HAS_PIL = False

# ── Paths ────────────────────────────────────────────────────────
ROOT      = Path(__file__).parent.parent
DATA_DIR  = ROOT / "data" / "datasets"
MODEL_DIR = ROOT / "models" / "vision"
MODEL_DIR.mkdir(parents=True, exist_ok=True)

DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print(f"Training device: {DEVICE}")

RIPENESS_CLASSES = ["fresh", "ripening", "ripe", "overripe", "deteriorating"]
N_CLASSES = len(RIPENESS_CLASSES)

# ── Dataset ──────────────────────────────────────────────────────
class ProduceDataset(Dataset):
    """
    Loads produce images + quality labels from a CSV manifest.
    If image_path is None/missing, returns a synthetic placeholder tensor —
    useful for pre-training the label head on known label distributions.
    """
    IMAGE_SIZE = (224, 224)

    def __init__(self, csv_path: Path, image_root: Path | None = None, augment: bool = False):
        self.df         = pd.read_csv(csv_path)
        self.image_root = image_root
        self.augment    = augment

        mean = [0.485, 0.456, 0.406]
        std  = [0.229, 0.224, 0.225]

        if augment:
            self.transform = transforms.Compose([
                transforms.RandomResizedCrop(224, scale=(0.7, 1.0)),
                transforms.RandomHorizontalFlip(),
                transforms.ColorJitter(brightness=0.3, contrast=0.3, saturation=0.3, hue=0.08),
                transforms.RandomRotation(20),
                transforms.RandomGrayscale(p=0.05),
                transforms.ToTensor(),
                transforms.Normalize(mean, std),
            ])
        else:
            self.transform = transforms.Compose([
                transforms.Resize(256),
                transforms.CenterCrop(224),
                transforms.ToTensor(),
                transforms.Normalize(mean, std),
            ])

    def __len__(self):
        return len(self.df)

    def __getitem__(self, idx):
        row = self.df.iloc[idx]

        # Load image or use synthetic placeholder
        img_loaded = False
        if self.image_root and HAS_PIL and pd.notna(row.get("image_path")):
            img_path = self.image_root / str(row["image_path"])
            if img_path.exists():
                try:
                    img = Image.open(img_path).convert("RGB")
                    img_tensor = self.transform(img)
                    img_loaded = True
                except Exception:
                    pass

        if not img_loaded:
            # Synthetic: random colour blob representing the produce
            stage = RIPENESS_CLASSES.index(row["ripeness_stage"])
            # Colour shifts from green→red as it deteriorates
            r = int(80 + stage * 35 + np.random.randint(-20, 20))
            g = int(200 - stage * 40 + np.random.randint(-20, 20))
            b = int(60 + np.random.randint(-15, 15))
            synth = np.zeros((224, 224, 3), dtype=np.uint8)
            synth[:, :] = [np.clip(r, 0, 255), np.clip(g, 0, 255), np.clip(b, 0, 255)]
            # Add random texture noise
            synth = synth.astype(np.float32)
            synth += np.random.normal(0, 15, synth.shape).clip(-30, 30)
            synth = synth.clip(0, 255).astype(np.uint8)
            if HAS_PIL:
                img = Image.fromarray(synth)
                img_tensor = self.transform(img)
            else:
                img_tensor = torch.zeros(3, 224, 224)

        # Labels
        ripeness_class  = torch.tensor(RIPENESS_CLASSES.index(row["ripeness_stage"]), dtype=torch.long)
        visual_quality  = torch.tensor(float(row["visual_quality"]) / 100.0, dtype=torch.float32)
        defect_score    = torch.tensor(float(row["defect_score"]),             dtype=torch.float32)
        color_score     = torch.tensor(float(row["color_score"]),              dtype=torch.float32)
        shriveling      = torch.tensor(float(row["shriveling_score"]),         dtype=torch.float32)
        bruising        = torch.tensor(float(row["bruising_score"]),           dtype=torch.float32)

        return {
            "image":          img_tensor,
            "ripeness_class": ripeness_class,
            "visual_quality": visual_quality,
            "defect_score":   defect_score,
            "color_score":    color_score,
            "shriveling":     shriveling,
            "bruising":       bruising,
        }


# ── Model ────────────────────────────────────────────────────────
class ProduceQualityModel(nn.Module):
    """
    EfficientNetB0 backbone + multi-head quality prediction.
    """
    def __init__(self, n_classes: int = 5, dropout: float = 0.35):
        super().__init__()

        if HAS_TIMM:
            self.backbone = timm.create_model(
                "efficientnet_b0", pretrained=True, num_classes=0
            )
            feat_dim = self.backbone.num_features
        else:
            base = efficientnet_b0(weights=EfficientNet_B0_Weights.DEFAULT)
            # Remove the classifier head
            self.backbone = nn.Sequential(*list(base.children())[:-1])
            self.backbone.add_module("pool", nn.AdaptiveAvgPool2d(1))
            feat_dim = 1280

        self.pool    = nn.AdaptiveAvgPool2d(1) if not HAS_TIMM else nn.Identity()
        self.dropout = nn.Dropout(p=dropout)

        # Shared neck
        self.neck = nn.Sequential(
            nn.Linear(feat_dim, 512),
            nn.BatchNorm1d(512),
            nn.ReLU(inplace=True),
            nn.Dropout(p=0.2),
        )

        # Task heads
        self.head_ripeness = nn.Linear(512, n_classes)      # classification
        self.head_quality  = nn.Linear(512, 1)              # regression 0-1
        self.head_defect   = nn.Linear(512, 1)              # regression 0-1
        self.head_color    = nn.Linear(512, 1)              # regression 0-1
        self.head_shrivel  = nn.Linear(512, 1)              # regression 0-1
        self.head_bruise   = nn.Linear(512, 1)              # regression 0-1

    def forward(self, x):
        if HAS_TIMM:
            feat = self.backbone(x)
        else:
            feat = self.backbone(x)
            feat = feat.flatten(1)

        feat = self.dropout(feat)
        neck = self.neck(feat)

        return {
            "ripeness":       self.head_ripeness(neck),
            "visual_quality": torch.sigmoid(self.head_quality(neck)).squeeze(1),
            "defect_score":   torch.sigmoid(self.head_defect(neck)).squeeze(1),
            "color_score":    torch.sigmoid(self.head_color(neck)).squeeze(1),
            "shriveling":     torch.sigmoid(self.head_shrivel(neck)).squeeze(1),
            "bruising":       torch.sigmoid(self.head_bruise(neck)).squeeze(1),
        }

    def freeze_backbone(self):
        for p in self.backbone.parameters():
            p.requires_grad = False

    def unfreeze_last_blocks(self, n_blocks: int = 2):
        """Unfreeze last n blocks of EfficientNet for fine-tuning."""
        if HAS_TIMM:
            # timm EfficientNet: unfreeze last n blocks
            blocks = list(self.backbone.blocks)
            for block in blocks[-n_blocks:]:
                for p in block.parameters():
                    p.requires_grad = True
            # Always unfreeze head conv
            for p in self.backbone.conv_head.parameters():
                p.requires_grad = True
            for p in self.backbone.bn2.parameters():
                p.requires_grad = True
        else:
            # Unfreeze everything for fallback
            for p in self.backbone.parameters():
                p.requires_grad = True


# ── Loss ─────────────────────────────────────────────────────────
class MultiTaskLoss(nn.Module):
    def __init__(self, w_cls=1.0, w_reg=0.5, w_aux=0.25):
        super().__init__()
        self.ce  = nn.CrossEntropyLoss(label_smoothing=0.05)
        self.mse = nn.MSELoss()
        self.w_cls = w_cls
        self.w_reg = w_reg
        self.w_aux = w_aux

    def forward(self, preds: dict, batch: dict) -> tuple[torch.Tensor, dict]:
        l_cls  = self.ce(preds["ripeness"], batch["ripeness_class"].to(DEVICE))
        l_qual = self.mse(preds["visual_quality"], batch["visual_quality"].to(DEVICE))
        l_def  = self.mse(preds["defect_score"],   batch["defect_score"].to(DEVICE))
        l_clr  = self.mse(preds["color_score"],    batch["color_score"].to(DEVICE))
        l_shr  = self.mse(preds["shriveling"],     batch["shriveling"].to(DEVICE))
        l_bru  = self.mse(preds["bruising"],       batch["bruising"].to(DEVICE))

        total = (self.w_cls * l_cls +
                 self.w_reg * l_qual +
                 self.w_aux * (l_def + l_clr + l_shr + l_bru))

        return total, {
            "cls": l_cls.item(), "quality": l_qual.item(),
            "defect": l_def.item(), "color": l_clr.item(),
        }


# ── Training loop ────────────────────────────────────────────────
def run_epoch(model, loader, criterion, optimizer, is_train: bool) -> dict:
    model.train(is_train)
    total_loss, n_correct, n_total = 0.0, 0, 0
    sub_losses = {"cls": 0, "quality": 0, "defect": 0, "color": 0}

    with torch.set_grad_enabled(is_train):
        for batch in loader:
            img = batch["image"].to(DEVICE)
            preds = model(img)
            loss, sub = criterion(preds, batch)

            if is_train:
                optimizer.zero_grad()
                loss.backward()
                nn.utils.clip_grad_norm_(model.parameters(), max_norm=2.0)
                optimizer.step()

            total_loss += loss.item() * len(img)
            for k in sub_losses:
                sub_losses[k] += sub.get(k, 0) * len(img)

            # Ripeness accuracy
            pred_cls = preds["ripeness"].argmax(1)
            n_correct += (pred_cls == batch["ripeness_class"].to(DEVICE)).sum().item()
            n_total   += len(img)

    n = max(n_total, 1)
    return {
        "loss":     total_loss / n,
        "ripeness_acc": n_correct / n,
        **{k: v / n for k, v in sub_losses.items()},
    }


def train(args):
    print("\n" + "=" * 60)
    print("NAVYA Vision Model Training")
    print("=" * 60)

    # ── Data ────────────────────────────────────────────────────
    if not (DATA_DIR / "vision_train.csv").exists():
        print("Vision data not found. Generating now ...")
        import subprocess, sys
        subprocess.run([sys.executable,
                        str(ROOT / "data" / "generate_vision_data.py")], check=True)

    vision_cfg_path = DATA_DIR / "vision_config.json"
    image_root = None
    if vision_cfg_path.exists():
        cfg = json.loads(vision_cfg_path.read_text())
        if cfg.get("has_real_images"):
            image_root = Path(cfg["image_root"])

    train_ds = ProduceDataset(DATA_DIR / "vision_train.csv", image_root=image_root, augment=True)
    val_ds   = ProduceDataset(DATA_DIR / "vision_val.csv",   image_root=image_root, augment=False)

    train_loader = DataLoader(train_ds, batch_size=args.batch_size, shuffle=True,
                              num_workers=args.num_workers, pin_memory=False)
    val_loader   = DataLoader(val_ds,   batch_size=args.batch_size, shuffle=False,
                              num_workers=args.num_workers, pin_memory=False)

    print(f"Train: {len(train_ds):,}  Val: {len(val_ds):,}")
    print(f"Image source: {'Real images from ' + str(image_root) if image_root else 'Synthetic placeholders'}")

    # ── Model ───────────────────────────────────────────────────
    model     = ProduceQualityModel(n_classes=N_CLASSES).to(DEVICE)
    criterion = MultiTaskLoss()

    history = {"train_loss": [], "val_loss": [], "train_acc": [], "val_acc": []}
    best_val_loss = float("inf")

    # ── Phase 1: Frozen backbone ─────────────────────────────────
    print(f"\nPhase 1: Head-only training ({args.phase1_epochs} epochs) ...")
    model.freeze_backbone()
    optimizer = optim.Adam(
        filter(lambda p: p.requires_grad, model.parameters()),
        lr=args.lr_phase1, weight_decay=1e-4
    )
    scheduler = optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=args.phase1_epochs, eta_min=1e-5)

    for epoch in range(1, args.phase1_epochs + 1):
        t0 = time.time()
        tr = run_epoch(model, train_loader, criterion, optimizer, is_train=True)
        va = run_epoch(model, val_loader,   criterion, optimizer, is_train=False)
        scheduler.step()

        history["train_loss"].append(tr["loss"])
        history["val_loss"].append(va["loss"])
        history["train_acc"].append(tr["ripeness_acc"])
        history["val_acc"].append(va["ripeness_acc"])

        print(f"  E{epoch:02d}/{args.phase1_epochs}  "
              f"loss {tr['loss']:.4f}/{va['loss']:.4f}  "
              f"ripeness_acc {tr['ripeness_acc']:.3f}/{va['ripeness_acc']:.3f}  "
              f"({time.time()-t0:.1f}s)")

        if va["loss"] < best_val_loss:
            best_val_loss = va["loss"]
            torch.save(model.state_dict(), MODEL_DIR / "best_model.pt")

    # ── Phase 2: Fine-tune last 2 blocks ─────────────────────────
    print(f"\nPhase 2: End-to-end fine-tuning ({args.phase2_epochs} epochs) ...")
    model.unfreeze_last_blocks(n_blocks=2)
    optimizer = optim.Adam(
        model.parameters(), lr=args.lr_phase2, weight_decay=1e-4
    )
    scheduler = optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=args.phase2_epochs, eta_min=1e-6)

    for epoch in range(1, args.phase2_epochs + 1):
        t0 = time.time()
        tr = run_epoch(model, train_loader, criterion, optimizer, is_train=True)
        va = run_epoch(model, val_loader,   criterion, optimizer, is_train=False)
        scheduler.step()

        history["train_loss"].append(tr["loss"])
        history["val_loss"].append(va["loss"])
        history["train_acc"].append(tr["ripeness_acc"])
        history["val_acc"].append(va["ripeness_acc"])

        print(f"  E{epoch:02d}/{args.phase2_epochs}  "
              f"loss {tr['loss']:.4f}/{va['loss']:.4f}  "
              f"ripeness_acc {tr['ripeness_acc']:.3f}/{va['ripeness_acc']:.3f}  "
              f"({time.time()-t0:.1f}s)")

        if va["loss"] < best_val_loss:
            best_val_loss = va["loss"]
            torch.save(model.state_dict(), MODEL_DIR / "best_model.pt")

    # ── Save final + training curves ─────────────────────────────
    torch.save(model.state_dict(), MODEL_DIR / "final_model.pt")

    meta = {
        "architecture":    "EfficientNetB0 (timm)" if HAS_TIMM else "EfficientNetB0 (torchvision)",
        "ripeness_classes": RIPENESS_CLASSES,
        "input_size":      [224, 224],
        "mean":            [0.485, 0.456, 0.406],
        "std":             [0.229, 0.224, 0.225],
        "best_val_loss":   round(best_val_loss, 4),
        "total_epochs":    args.phase1_epochs + args.phase2_epochs,
        "trained_on_real_images": image_root is not None,
    }
    (MODEL_DIR / "metadata.json").write_text(json.dumps(meta, indent=2))

    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(12, 4))
    ax1.plot(history["train_loss"], label="Train"); ax1.plot(history["val_loss"], label="Val")
    ax1.set_title("Loss"); ax1.legend(); ax1.set_xlabel("Epoch")
    ax2.plot(history["train_acc"], label="Train"); ax2.plot(history["val_acc"], label="Val")
    ax2.set_title("Ripeness Accuracy"); ax2.legend(); ax2.set_xlabel("Epoch")
    plt.tight_layout()
    plt.savefig(MODEL_DIR / "training_curves.png", dpi=120)

    print("\n" + "=" * 60)
    print("VISION MODEL TRAINING COMPLETE")
    print("=" * 60)
    print(f"Best val loss:  {best_val_loss:.4f}")
    print(f"Models saved to: {MODEL_DIR}")
    print(f"  - best_model.pt  (best validation loss)")
    print(f"  - final_model.pt (end of training)")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--batch_size",    type=int,   default=32)
    parser.add_argument("--phase1_epochs", type=int,   default=5,    help="Head-only epochs")
    parser.add_argument("--phase2_epochs", type=int,   default=15,   help="Fine-tune epochs")
    parser.add_argument("--lr_phase1",     type=float, default=3e-3)
    parser.add_argument("--lr_phase2",     type=float, default=5e-5)
    parser.add_argument("--num_workers",   type=int,   default=0)
    args = parser.parse_args()
    train(args)
