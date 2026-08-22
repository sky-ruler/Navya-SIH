"""
NAVYA — Vision Model Inference
================================
Loads trained EfficientNetB0 and runs quality assessment on a produce image.

Usage:
    from inference.vision_inference import VisionPredictor
    predictor = VisionPredictor()
    result = predictor.predict_from_path("path/to/tomato.jpg")
    result = predictor.predict_from_bytes(image_bytes)
"""

import json
import io
from pathlib import Path
from typing import Union

import torch
import torch.nn as nn
from torchvision import transforms
from PIL import Image

ROOT      = Path(__file__).parent.parent
MODEL_DIR = ROOT / "models" / "vision"

RIPENESS_CLASSES = ["fresh", "ripening", "ripe", "overripe", "deteriorating"]

DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")


def _build_model():
    """Build model architecture (must match training)."""
    try:
        import timm
        backbone = timm.create_model("efficientnet_b0", pretrained=False, num_classes=0)
        feat_dim = backbone.num_features
        use_timm = True
    except ImportError:
        from torchvision.models import efficientnet_b0
        backbone = nn.Sequential(*list(efficientnet_b0().children())[:-1])
        backbone.add_module("pool", nn.AdaptiveAvgPool2d(1))
        feat_dim = 1280
        use_timm = False

    class ProduceQualityModel(nn.Module):
        def __init__(self):
            super().__init__()
            self.backbone = backbone
            self.use_timm = use_timm
            self.dropout  = nn.Dropout(p=0.35)
            self.neck = nn.Sequential(
                nn.Linear(feat_dim, 512), nn.BatchNorm1d(512),
                nn.ReLU(inplace=True), nn.Dropout(p=0.2),
            )
            self.head_ripeness = nn.Linear(512, 5)
            self.head_quality  = nn.Linear(512, 1)
            self.head_defect   = nn.Linear(512, 1)
            self.head_color    = nn.Linear(512, 1)
            self.head_shrivel  = nn.Linear(512, 1)
            self.head_bruise   = nn.Linear(512, 1)

        def forward(self, x):
            feat = self.backbone(x)
            if not self.use_timm:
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

    return ProduceQualityModel()


class VisionPredictor:
    def __init__(self, model_path: str | None = None):
        meta_path = MODEL_DIR / "metadata.json"
        if not meta_path.exists():
            raise FileNotFoundError(
                f"Vision model not found at {MODEL_DIR}. "
                "Run: python training/train_vision_model.py"
            )
        self.meta = json.loads(meta_path.read_text())

        self.model = _build_model().to(DEVICE)
        weights = model_path or str(MODEL_DIR / "best_model.pt")
        state = torch.load(weights, map_location=DEVICE, weights_only=True)
        self.model.load_state_dict(state)
        self.model.eval()

        self.transform = transforms.Compose([
            transforms.Resize(256),
            transforms.CenterCrop(224),
            transforms.ToTensor(),
            transforms.Normalize(
                mean=self.meta["mean"],
                std=self.meta["std"]
            ),
        ])

    def _run(self, img: Image.Image) -> dict:
        img = img.convert("RGB")
        tensor = self.transform(img).unsqueeze(0).to(DEVICE)

        with torch.no_grad():
            preds = self.model(tensor)

        # Ripeness
        proba       = torch.softmax(preds["ripeness"], dim=1).cpu().numpy()[0]
        ripeness_idx = int(proba.argmax())
        ripeness_stage = RIPENESS_CLASSES[ripeness_idx]
        ripeness_conf  = round(float(proba.max()), 3)

        # Regression outputs
        visual_quality   = round(float(preds["visual_quality"].cpu()) * 100, 1)
        defect_score     = round(float(preds["defect_score"].cpu()), 3)
        color_score      = round(float(preds["color_score"].cpu()), 3)
        shriveling_score = round(float(preds["shriveling"].cpu()), 3)
        bruising_score   = round(float(preds["bruising"].cpu()), 3)

        # Visual contribution: quality relative to perfect
        visual_contribution = round(max(0, (100 - visual_quality) / 100), 2)

        return {
            "ripeness_stage":     ripeness_stage,
            "ripeness_confidence":ripeness_conf,
            "visual_quality_score": visual_quality,
            "defect_score":       defect_score,
            "color_score":        color_score,
            "shriveling_score":   shriveling_score,
            "bruising_score":     bruising_score,
            "visual_contribution":visual_contribution,
            "ripeness_probabilities": {
                cls: round(float(p), 3)
                for cls, p in zip(RIPENESS_CLASSES, proba)
            },
        }

    def predict_from_path(self, image_path: Union[str, Path]) -> dict:
        img = Image.open(image_path)
        return self._run(img)

    def predict_from_bytes(self, image_bytes: bytes) -> dict:
        img = Image.open(io.BytesIO(image_bytes))
        return self._run(img)

    def predict_from_pil(self, img: Image.Image) -> dict:
        return self._run(img)


if __name__ == "__main__":
    import sys
    if len(sys.argv) < 2:
        print("Usage: python vision_inference.py <image_path>")
        print("\nRunning with a synthetic test image ...")
        import numpy as np
        # Simulate a ripe tomato (orange-red)
        synth = np.zeros((224, 224, 3), dtype=np.uint8)
        synth[:, :] = [200, 60, 40]
        synth += np.random.randint(-20, 20, synth.shape, dtype=np.int16).clip(0, 255).astype(np.uint8)
        img = Image.fromarray(synth.clip(0, 255).astype(np.uint8))
    else:
        img = Image.open(sys.argv[1])

    predictor = VisionPredictor()
    result = predictor.predict_from_pil(img)

    print("\nVision Model — Prediction")
    print("=" * 40)
    print(f"Ripeness Stage:    {result['ripeness_stage']}  ({result['ripeness_confidence']:.1%} confident)")
    print(f"Visual Quality:    {result['visual_quality_score']}/100")
    print(f"Defect Score:      {result['defect_score']:.3f}")
    print(f"Color Score:       {result['color_score']:.3f}")
    print(f"Shriveling:        {result['shriveling_score']:.3f}")
    print(f"Bruising:          {result['bruising_score']:.3f}")
    print(f"\nRipeness probabilities:")
    for k, v in result["ripeness_probabilities"].items():
        bar = "█" * int(v * 30)
        print(f"  {k:<14}  {v:.3f}  {bar}")
