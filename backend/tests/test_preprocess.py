from pathlib import Path

import numpy as np
import torch
from PIL import Image
from torchvision import transforms

from app.config import ModelConfig
from app.inference import to_tensor


def cfg(grayscale: bool) -> ModelConfig:
    return ModelConfig(
        id="m", label="M", arch="resnet50", weights=Path("x"), version="v",
        classes=("covid19", "normal", "pneumonia", "tuberculosis"), input_size=224,
        mean=(0.485, 0.456, 0.406), std=(0.229, 0.224, 0.225), target_layer="layer4",
        grayscale=grayscale,
    )


def tinted_image() -> Image.Image:
    rng = np.random.default_rng(0)
    return Image.fromarray(rng.integers(0, 255, (310, 270, 3), dtype=np.uint8), "RGB")


def test_matches_the_training_test_transform_exactly():
    # The team's tahmin.py: Grayscale(3) → Resize((224, 224)) → ToTensor → Normalize(ImageNet)
    reference = transforms.Compose([
        transforms.Grayscale(num_output_channels=3),
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
    ])
    img = tinted_image()
    expected = reference(img).unsqueeze(0)
    assert torch.allclose(to_tensor(img, cfg(grayscale=True)), expected, atol=1e-6)


def test_colour_is_kept_when_grayscale_is_off():
    x = to_tensor(tinted_image(), cfg(grayscale=False))
    assert not torch.allclose(x[0, 0], x[0, 1])
