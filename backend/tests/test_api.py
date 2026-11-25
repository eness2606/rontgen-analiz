import pytest
from fastapi.testclient import TestClient

from app.main import create_app

from .conftest import CLASSES, png_bytes, write_config


@pytest.fixture
def client_ready(tmp_path, weight_files):
    cfg = write_config(tmp_path, {"resnet50": str(weight_files["resnet50"]), "densenet121": str(weight_files["densenet121"])})
    with TestClient(create_app(cfg)) as c:
        yield c


@pytest.fixture
def client_demo(tmp_path):
    cfg = write_config(tmp_path, {})
    with TestClient(create_app(cfg)) as c:
        yield c


def post(client, data=b"", name="x.png", ctype="image/png", model=None):
    form = {"model": model} if model else {}
    return client.post("/predict", files={"file": (name, data, ctype)}, data=form)


def test_models_lists_both_with_status(client_ready, client_demo):
    body = client_ready.get("/models").json()
    assert body["default"] == "resnet50"
    assert [(m["id"], m["label"], m["ready"]) for m in body["models"]] == [
        ("resnet50", "ResNet50", True),
        ("densenet121", "DenseNet121", True),
    ]
    assert all(m["ready"] is False for m in client_demo.get("/models").json()["models"])


@pytest.mark.parametrize("model", ["resnet50", "densenet121"])
def test_predict_with_real_weights_follows_contract(client_ready, model):
    r = post(client_ready, png_bytes(), model=model)
    assert r.status_code == 200, r.text
    b = r.json()
    assert b["model"] == model
    assert b["prediction"] in CLASSES
    assert set(b["probabilities"]) == set(CLASSES)
    assert sum(b["probabilities"].values()) == pytest.approx(1, abs=1e-4)
    assert b["confidence"] == b["probabilities"][b["prediction"]]
    assert b["heatmap"].startswith("data:image/png;base64,")
    assert b["model_version"] == f"{model}-test"
    assert isinstance(b["processing_ms"], int)


def test_models_can_disagree(client_ready):
    a = post(client_ready, png_bytes(), model="resnet50").json()["probabilities"]
    b = post(client_ready, png_bytes(), model="densenet121").json()["probabilities"]
    assert a != b


def test_default_model_when_none_given(client_ready):
    assert post(client_ready, png_bytes()).json()["model"] == "resnet50"


def test_demo_mode_when_weights_missing(client_demo):
    r1 = post(client_demo, png_bytes(), model="densenet121").json()
    r2 = post(client_demo, png_bytes(), model="densenet121").json()
    assert r1["model_version"] == "mock-densenet121"
    assert r1["probabilities"] == r2["probabilities"]  # deterministic
    assert r1["heatmap"].startswith("data:image/png;base64,")
    assert post(client_demo, png_bytes(), model="resnet50").json()["probabilities"] != r1["probabilities"]


def test_unknown_model_is_a_400_with_turkish_error(client_demo):
    r = post(client_demo, png_bytes(), model="vgg16")
    assert r.status_code == 400
    assert r.json() == {"error": "Bilinmeyen model: vgg16"}


def test_missing_file_is_400(client_demo):
    r = client_demo.post("/predict", data={"model": "resnet50"})
    assert r.status_code == 400
    assert r.json() == {"error": "Lütfen bir röntgen görüntüsü seçin."}


def test_non_image_bytes_are_415(client_demo):
    r = post(client_demo, b"hello", name="fake.png")
    assert r.status_code == 415
    assert r.json() == {"error": "Geçersiz görüntü dosyası."}


def test_oversized_file_is_413(client_demo):
    big = png_bytes()[:8] + b"\0" * (10 * 1024 * 1024 + 1)
    r = post(client_demo, big)
    assert r.status_code == 413
    assert "10 MB" in r.json()["error"]


def test_health(client_demo):
    assert client_demo.get("/health").json() == {"status": "ok"}


@pytest.fixture
def client_no_heatmap(tmp_path, weight_files, monkeypatch):
    import app.inference as inference

    def boom(*a, **kw):
        raise AssertionError("Grad-CAM must not run when heatmaps are off")

    monkeypatch.setattr(inference.GradCam, "__call__", boom)
    cfg = write_config(tmp_path, {"resnet50": str(weight_files["resnet50"])}, heatmap=False)
    with TestClient(create_app(cfg)) as c:
        yield c


def test_heatmap_off_skips_gradcam_and_returns_null(client_no_heatmap):
    b = post(client_no_heatmap, png_bytes(), model="resnet50").json()
    assert b["heatmap"] is None
    assert b["prediction"] in CLASSES
    assert sum(b["probabilities"].values()) == pytest.approx(1, abs=1e-4)


def test_heatmap_off_in_demo_mode_too(client_no_heatmap):
    assert post(client_no_heatmap, png_bytes(), model="densenet121").json()["heatmap"] is None
