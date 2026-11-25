"""Grad-CAM for torchvision CNNs, and the transparent PNG overlay the site draws over the X-ray."""

from __future__ import annotations

import base64
import io

import numpy as np
import torch
import torch.nn.functional as F
from PIL import Image
from torch import nn

HEATMAP_MAX_SIDE = 512


class GradCam:
    """Hooks one layer; calling it runs a forward and backward pass and returns (logits, cam in 0..1)."""

    def __init__(self, model: nn.Module, layer: str):
        try:
            target = model.get_submodule(layer)
        except AttributeError as e:
            raise ValueError(f"Modelde '{layer}' adında bir katman yok (models.json → target_layer).") from e
        self.model = model
        self._acts: torch.Tensor | None = None
        self._grads: torch.Tensor | None = None
        self._handle = target.register_forward_hook(self._hook)

    def _hook(self, _module, _inp, out: torch.Tensor):
        if not torch.is_grad_enabled():
            return None
        self._acts = out
        out.register_hook(self._save_grad)
        # DenseNet applies an in-place ReLU right after `features`; hand the rest of the network
        # a copy so the activations kept here are not overwritten.
        return out.clone()

    def _save_grad(self, g: torch.Tensor) -> None:
        self._grads = g

    def __call__(self, x: torch.Tensor, class_index: int | None = None) -> tuple[torch.Tensor, np.ndarray]:
        self.model.zero_grad(set_to_none=True)
        with torch.enable_grad():
            logits = self.model(x)
            idx = int(logits.argmax(1).item()) if class_index is None else class_index
            logits[0, idx].backward()
        assert self._acts is not None and self._grads is not None
        weights = self._grads.mean(dim=(2, 3), keepdim=True)
        cam = F.relu((weights * self._acts).sum(dim=1))[0].detach()
        cam = cam - cam.min()
        peak = float(cam.max())
        cam = cam / peak if peak > 0 else torch.zeros_like(cam)
        self._acts = self._grads = None
        return logits.detach(), cam.detach().cpu().numpy().astype(np.float32)

    def close(self) -> None:
        self._handle.remove()


def _jet(v: np.ndarray) -> np.ndarray:
    """Cyan → yellow → red ramp in 0..255 RGB, matching the site's heatmap colours."""
    stops = np.array([0.0, 0.45, 0.75, 1.0])
    colours = np.array([[34, 211, 238], [255, 176, 32], [255, 96, 32], [255, 45, 45]], dtype=np.float32)
    out = np.empty(v.shape + (3,), dtype=np.float32)
    for c in range(3):
        out[..., c] = np.interp(v, stops, colours[:, c])
    return out


def heatmap_png(cam: np.ndarray, size: tuple[int, int]) -> str:
    """RGBA PNG data URL with the aspect ratio of `size` (the original image); cold areas are transparent."""
    w, h = size
    scale = min(1.0, HEATMAP_MAX_SIDE / max(w, h))
    out_w, out_h = max(1, round(w * scale)), max(1, round(h * scale))
    resized = Image.fromarray((np.clip(cam, 0, 1) * 255).astype(np.uint8), mode="L").resize((out_w, out_h), Image.BILINEAR)
    v = np.asarray(resized, dtype=np.float32) / 255.0
    rgb = _jet(v)
    alpha = np.clip((v - 0.15) / 0.85, 0, 1) ** 0.8 * 230  # below 15% fully transparent
    rgba = np.dstack([rgb, alpha]).astype(np.uint8)
    buf = io.BytesIO()
    Image.fromarray(rgba, mode="RGBA").save(buf, format="PNG", optimize=True)
    return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode("ascii")
