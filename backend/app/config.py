"""Reads models.json."""

from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path

CLASS_KEYS = ("normal", "pneumonia", "tuberculosis", "covid19")


@dataclass(frozen=True)
class ModelConfig:
    id: str
    label: str
    arch: str
    weights: Path
    version: str
    classes: tuple[str, ...]
    input_size: int
    mean: tuple[float, float, float]
    std: tuple[float, float, float]
    target_layer: str
    # Convert to greyscale (then 3 channels) before resizing, as transforms.Grayscale(3) does in training.
    grayscale: bool = True
    # Bring every upload to the dataset's image size first (the team trained on 256x256 images),
    # so phone photos and large scans look like training data before the model input resize.
    pre_resize: int | None = None
    # Grad-CAM heatmap in the response. Off = a plain forward pass and "heatmap": null.
    heatmap: bool = True


@dataclass(frozen=True)
class AppConfig:
    default: str
    models: dict[str, ModelConfig]


def load_config(path: str | Path) -> AppConfig:
    path = Path(path)
    raw = json.loads(path.read_text(encoding="utf-8"))
    base = path.parent
    models: dict[str, ModelConfig] = {}
    for mid, m in raw["models"].items():
        classes = tuple(m["classes"])
        if sorted(classes) != sorted(CLASS_KEYS):
            raise ValueError(f"{mid}: 'classes' şu dört anahtarı içermeli: {', '.join(CLASS_KEYS)}")
        weights = Path(m["weights"])
        models[mid] = ModelConfig(
            id=mid,
            label=m.get("label", mid),
            arch=m["arch"],
            weights=weights if weights.is_absolute() else base / weights,
            version=m.get("version", mid),
            classes=classes,
            input_size=int(m.get("input_size", 224)),
            mean=tuple(m.get("mean", (0.485, 0.456, 0.406))),
            std=tuple(m.get("std", (0.229, 0.224, 0.225))),
            target_layer=m["target_layer"],
            grayscale=bool(m.get("grayscale", True)),
            pre_resize=int(m["pre_resize"]) if m.get("pre_resize") else None,
            heatmap=bool(m.get("heatmap", True)),
        )
    default = raw.get("default") or next(iter(models))
    if default not in models:
        raise ValueError(f"default '{default}' models içinde yok")
    return AppConfig(default=default, models=models)
