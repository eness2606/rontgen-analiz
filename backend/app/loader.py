"""Build the torchvision architectures and load the team's checkpoints in the common formats."""

from __future__ import annotations

import logging
from collections import OrderedDict
from pathlib import Path

import torch
from torch import nn
from torchvision import models as tvm

SUPPORTED = ("resnet50", "densenet121")
log = logging.getLogger("rontgenai")


def build_arch(arch: str, num_classes: int) -> nn.Module:
    """An untrained torchvision model whose last layer has `num_classes` outputs."""
    if arch == "resnet50":
        m = tvm.resnet50(weights=None)
        m.fc = nn.Linear(m.fc.in_features, num_classes)
        return m
    if arch == "densenet121":
        m = tvm.densenet121(weights=None)
        m.classifier = nn.Linear(m.classifier.in_features, num_classes)
        return m
    raise ValueError(f"Desteklenmeyen mimari: {arch} (desteklenenler: {', '.join(SUPPORTED)})")


def _extract_state_dict(obj: object) -> dict[str, torch.Tensor]:
    """Accepts a bare state_dict or a training checkpoint dict wrapping one."""
    if isinstance(obj, dict):
        for key in ("model_state_dict", "state_dict", "model"):
            inner = obj.get(key)
            if isinstance(inner, dict):
                return inner
        if all(isinstance(v, torch.Tensor) for v in obj.values()):
            return obj  # type: ignore[return-value]
    raise ValueError("Model dosyası tanınmadı: state_dict, {'model_state_dict': ...} ya da tam model bekleniyor.")


def _strip_prefix(sd: dict[str, torch.Tensor], prefix: str = "module.") -> dict[str, torch.Tensor]:
    """nn.DataParallel saves every key with a 'module.' prefix."""
    if not any(k.startswith(prefix) for k in sd):
        return sd
    return OrderedDict((k[len(prefix):] if k.startswith(prefix) else k, v) for k, v in sd.items())


def _output_features(m: nn.Module) -> int | None:
    head = getattr(m, "fc", None) or getattr(m, "classifier", None)
    return getattr(head, "out_features", None)


def load_model(path: str | Path, arch: str, num_classes: int) -> nn.Module:
    """Loads a checkpoint (state_dict, wrapped state_dict or a whole pickled model) in eval mode on CPU."""
    path = Path(path)
    try:
        # Safe mode first: plain tensors only, no code runs while unpickling.
        obj = torch.load(path, map_location="cpu", weights_only=True)
    except Exception:
        # A whole pickled model needs full unpickling, which can run code: only for your team's own files.
        log.warning("%s güvenli modda açılamadı; tüm model olarak yükleniyor (yalnızca güvendiğiniz dosyalar).", path.name)
        obj = torch.load(path, map_location="cpu", weights_only=False)

    if isinstance(obj, nn.Module):
        model = obj
    else:
        sd = _strip_prefix(_extract_state_dict(obj))
        model = build_arch(arch, num_classes)
        head_key = "fc.weight" if arch == "resnet50" else "classifier.weight"
        if head_key in sd and sd[head_key].shape[0] != num_classes:
            raise ValueError(
                f"{path.name}: modelin sınıf sayısı {sd[head_key].shape[0]}, models.json'da {num_classes} sınıf var."
            )
        model.load_state_dict(sd)

    out = _output_features(model)
    if out is not None and out != num_classes:
        raise ValueError(f"{path.name}: modelin sınıf sayısı {out}, models.json'da {num_classes} sınıf var.")
    return model.eval()
