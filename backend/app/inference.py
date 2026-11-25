"""One loaded model (or its demo stand-in) answering predict requests."""

from __future__ import annotations

import hashlib
import io
import logging
import threading
import time

import numpy as np
import torch
from PIL import Image
from torch import nn
from torchvision import transforms

from .config import CLASS_KEYS, ModelConfig
from .gradcam import GradCam, heatmap_png
from .loader import load_model

log = logging.getLogger("rontgenai")


def open_xray(data: bytes) -> Image.Image:
    """Decodes the upload as RGB (X-rays are greyscale; the networks expect three channels)."""
    img = Image.open(io.BytesIO(data))
    img.load()
    return img.convert("RGB")


def to_tensor(img: Image.Image, cfg: ModelConfig) -> torch.Tensor:
    """The training test transform, step for step:
    [Grayscale(3)] → [Resize((pre, pre)), the dataset size] → Resize((s, s)) → ToTensor → Normalize.

    A plain resize with no centre crop, so the heatmap also lines up with the whole uploaded image.
    """
    steps = [transforms.Grayscale(num_output_channels=3)] if cfg.grayscale else []
    if cfg.pre_resize:
        steps.append(transforms.Resize((cfg.pre_resize, cfg.pre_resize)))
    steps += [
        transforms.Resize((cfg.input_size, cfg.input_size)),
        transforms.ToTensor(),
        transforms.Normalize(list(cfg.mean), list(cfg.std)),
    ]
    return transforms.Compose(steps)(img).unsqueeze(0)


class Predictor:
    def __init__(self, cfg: ModelConfig):
        self.cfg = cfg
        self.model: nn.Module | None = None
        self.load_error: str | None = None
        self._cam: GradCam | None = None
        self._lock = threading.Lock()  # Grad-CAM hooks keep per-call state
        if cfg.weights.is_file():
            try:
                self.model = load_model(cfg.weights, cfg.arch, len(cfg.classes))
                if cfg.heatmap:
                    self._cam = GradCam(self.model, cfg.target_layer)
                log.info("%s yüklendi: %s", cfg.id, cfg.weights)
            except Exception as e:  # keep the server up; the model answers in demo mode
                self.model = None
                self.load_error = str(e)
                log.error("%s yüklenemedi, demo modunda: %s", cfg.id, e)
        else:
            log.warning("%s için ağırlık dosyası yok (%s), demo modunda.", cfg.id, cfg.weights)

    @property
    def ready(self) -> bool:
        return self.model is not None

    def predict(self, data: bytes) -> dict:
        started = time.perf_counter()
        img = open_xray(data)
        if self.ready:
            probs, cam = self._run(img)
            version = self.cfg.version
        else:
            probs, cam = _mock(data, self.cfg.id)
            version = f"mock-{self.cfg.id}"
        prediction = max(probs, key=probs.get)
        return {
            "prediction": prediction,
            "confidence": probs[prediction],
            "probabilities": probs,
            "heatmap": heatmap_png(cam, img.size) if self.cfg.heatmap and cam is not None else None,
            "model_version": version,
            "model": self.cfg.id,
            "processing_ms": round((time.perf_counter() - started) * 1000),
        }

    def _run(self, img: Image.Image) -> tuple[dict[str, float], np.ndarray | None]:
        x = to_tensor(img, self.cfg)
        if self._cam is None:  # heatmaps off: a plain forward pass
            assert self.model is not None
            with torch.no_grad():
                logits, cam = self.model(x), None
        else:
            with self._lock:
                logits, cam = self._cam(x)
        p = torch.softmax(logits[0], dim=0).tolist()
        probs = {cls: round(float(v), 4) for cls, v in zip(self.cfg.classes, p)}
        return _normalise(probs), cam


def _normalise(probs: dict[str, float]) -> dict[str, float]:
    """Rounded probabilities in the site's class order, nudged so they sum to exactly 1."""
    ordered = {k: probs[k] for k in CLASS_KEYS}
    top = max(ordered, key=ordered.get)
    ordered[top] = round(ordered[top] + (1 - sum(ordered.values())), 4)
    return ordered


def _mock(data: bytes, model_id: str) -> tuple[dict[str, float], np.ndarray]:
    """Deterministic stand-in: same image and model → same answer; models disagree."""
    seed = int.from_bytes(hashlib.sha256(model_id.encode() + data).digest()[:8], "big")
    rng = np.random.default_rng(seed)
    winner = CLASS_KEYS[seed % 4]
    conf = 0.7 + rng.random() * 0.27
    rest = rng.random(3) + 0.1
    rest = rest / rest.sum() * (1 - conf)
    probs = {winner: round(conf, 4)}
    for k, v in zip([c for c in CLASS_KEYS if c != winner], rest):
        probs[k] = round(float(v), 4)
    # blobs over the lung fields
    yy, xx = np.mgrid[0:14, 0:14] / 13.0
    cam = np.zeros((14, 14), dtype=np.float32)
    for _ in range(1 + seed % 3):
        cx = rng.uniform(0.25, 0.45) if rng.random() < 0.5 else rng.uniform(0.55, 0.75)
        cy = rng.uniform(0.3, 0.75)
        cam = np.maximum(cam, np.exp(-((xx - cx) ** 2 + (yy - cy) ** 2) / 0.012).astype(np.float32))
    return _normalise(probs), cam
