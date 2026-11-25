import pytest
import torch

from app.loader import build_arch, load_model

from .conftest import CLASSES


@pytest.mark.parametrize("arch", ["resnet50", "densenet121"])
def test_build_arch_has_four_outputs(arch):
    m = build_arch(arch, 4).eval()
    with torch.no_grad():
        assert m(torch.zeros(1, 3, 64, 64)).shape == (1, 4)


def test_build_arch_rejects_unknown():
    with pytest.raises(ValueError, match="Desteklenmeyen mimari"):
        build_arch("vgg16", 4)


def test_loads_plain_state_dict(weight_files):
    m = load_model(weight_files["resnet50"], "resnet50", len(CLASSES))
    assert not m.training
    ref = torch.load(weight_files["resnet50"], map_location="cpu", weights_only=True)
    assert torch.equal(m.state_dict()["fc.weight"], ref["fc.weight"])


def test_loads_wrapped_state_dict_with_module_prefix(weight_files):
    m = load_model(weight_files["densenet121"], "densenet121", len(CLASSES))
    assert m.classifier.out_features == 4


def test_loads_full_pickled_model(weight_files):
    m = load_model(weight_files["resnet50_full"], "resnet50", len(CLASSES))
    assert m.fc.out_features == 4


def test_wrong_class_count_gives_clear_error(weight_files):
    with pytest.raises(ValueError, match="sınıf sayısı"):
        load_model(weight_files["resnet50"], "resnet50", 3)


def test_state_dicts_load_in_safe_weights_only_mode(weight_files, monkeypatch):
    calls = []
    real = torch.load

    def spy(*a, **kw):
        calls.append(kw.get("weights_only"))
        return real(*a, **kw)

    monkeypatch.setattr(torch, "load", spy)
    load_model(weight_files["resnet50"], "resnet50", len(CLASSES))
    assert calls == [True]


def test_whole_pickled_model_falls_back_to_full_unpickling(weight_files, monkeypatch):
    calls = []
    real = torch.load

    def spy(*a, **kw):
        calls.append(kw.get("weights_only"))
        return real(*a, **kw)

    monkeypatch.setattr(torch, "load", spy)
    load_model(weight_files["resnet50_full"], "resnet50", len(CLASSES))
    assert calls == [True, False]
