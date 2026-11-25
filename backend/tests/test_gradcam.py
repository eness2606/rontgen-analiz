import base64
import io

import numpy as np
import pytest
import torch
from PIL import Image

from app.gradcam import GradCam, heatmap_png
from app.loader import build_arch


@pytest.mark.parametrize("arch,layer", [("resnet50", "layer4"), ("densenet121", "features")])
def test_gradcam_returns_normalised_map_and_logits(arch, layer):
    torch.manual_seed(1)
    model = build_arch(arch, 4).eval()
    cam = GradCam(model, layer)
    logits, heat = cam(torch.rand(1, 3, 64, 64), class_index=2)
    assert logits.shape == (1, 4)
    assert heat.ndim == 2
    assert 0.0 <= float(heat.min()) and float(heat.max()) <= 1.0
    # hooks are removed: a plain forward afterwards must not keep graph state around
    cam.close()
    with torch.no_grad():
        model(torch.rand(1, 3, 64, 64))


def test_gradcam_unknown_layer():
    with pytest.raises(ValueError, match="katman"):
        GradCam(build_arch("resnet50", 4), "layer9")


def test_heatmap_png_matches_aspect_and_is_transparent_where_cold():
    heat = np.zeros((7, 7), dtype=np.float32)
    heat[3, 3] = 1.0
    url = heatmap_png(heat, size=(300, 400))
    assert url.startswith("data:image/png;base64,")
    img = Image.open(io.BytesIO(base64.b64decode(url.split(",", 1)[1])))
    assert img.mode == "RGBA"
    assert img.size[0] / img.size[1] == pytest.approx(300 / 400, rel=0.02)
    alpha = np.asarray(img)[..., 3]
    assert alpha[0, 0] == 0  # cold corner is see-through
    assert alpha.max() > 150  # hot centre is visible
