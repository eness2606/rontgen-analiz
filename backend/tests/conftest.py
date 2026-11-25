import io
import json
from pathlib import Path

import pytest
import torch
from PIL import Image

from app.loader import build_arch

CLASSES = ["covid19", "normal", "pneumonia", "tuberculosis"]


def png_bytes(w: int = 300, h: int = 360, mode: str = "L") -> bytes:
    img = Image.new(mode, (w, h), 40)
    for x in range(w // 4, w // 2):
        for y in range(h // 4, (3 * h) // 4, 3):
            img.putpixel((x, y), 200 if mode == "L" else (200, 200, 200))
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


def write_config(tmp: Path, weights: dict[str, str | None], heatmap: bool = True) -> Path:
    """A models.json pointing at the given weight files (None = file missing → demo mode)."""
    models = {}
    for name, label, layer in [("resnet50", "ResNet50", "layer4"), ("densenet121", "DenseNet121", "features")]:
        models[name] = {
            "label": label,
            "arch": name,
            "weights": weights.get(name) or f"weights/{name}-missing.pth",
            "version": f"{name}-test",
            "classes": CLASSES,
            "input_size": 64,
            "mean": [0.485, 0.456, 0.406],
            "std": [0.229, 0.224, 0.225],
            "target_layer": layer,
            "heatmap": heatmap,
        }
    path = tmp / "models.json"
    path.write_text(json.dumps({"default": "resnet50", "models": models}), encoding="utf-8")
    return path


@pytest.fixture(scope="session")
def weight_files(tmp_path_factory) -> dict[str, Path]:
    """Random-initialised checkpoints in the formats teams commonly save."""
    d = tmp_path_factory.mktemp("weights")
    torch.manual_seed(0)
    resnet = build_arch("resnet50", len(CLASSES))
    dense = build_arch("densenet121", len(CLASSES))
    files = {
        # plain state_dict
        "resnet50": d / "resnet50.pth",
        # {'model_state_dict': ...} with DataParallel 'module.' prefixes
        "densenet121": d / "densenet121.pth",
        # the whole pickled model
        "resnet50_full": d / "resnet50_full.pt",
    }
    torch.save(resnet.state_dict(), files["resnet50"])
    torch.save({"epoch": 3, "model_state_dict": {f"module.{k}": v for k, v in dense.state_dict().items()}}, files["densenet121"])
    torch.save(resnet, files["resnet50_full"])
    return files
