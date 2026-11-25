"""FastAPI app: POST /predict, GET /models, GET /health. Errors are {"error": "<Türkçe mesaj>"}."""

from __future__ import annotations

import logging
import os
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.concurrency import run_in_threadpool
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from PIL import UnidentifiedImageError

from .config import load_config
from .inference import Predictor

MAX_BYTES = 10 * 1024 * 1024
ACCEPTED = ("image/png", "image/jpeg", "image/webp")
DEFAULT_CONFIG = Path(__file__).resolve().parent.parent / "models.json"

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")


def _error(status: int, message: str) -> JSONResponse:
    return JSONResponse({"error": message}, status_code=status)


def _is_image(data: bytes) -> bool:
    return data[:4] == b"\x89PNG" or data[:3] == b"\xff\xd8\xff" or (data[:4] == b"RIFF" and data[8:12] == b"WEBP")


def create_app(config_path: str | Path | None = None) -> FastAPI:
    cfg = load_config(config_path or os.environ.get("MODELS_CONFIG", DEFAULT_CONFIG))

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        # Load every model once at start-up.
        app.state.predictors = {mid: Predictor(m) for mid, m in cfg.models.items()}
        yield

    app = FastAPI(title="RöntgenAI API", version="1.0", lifespan=lifespan)
    origins = [o.strip() for o in os.environ.get("ALLOWED_ORIGINS", "").split(",") if o.strip()]
    if origins:  # only needed when a browser calls the API directly; the Next.js proxy does not
        app.add_middleware(CORSMiddleware, allow_origins=origins, allow_methods=["GET", "POST"], allow_headers=["*"])

    @app.get("/health")
    def health():
        return {"status": "ok"}

    @app.get("/models")
    def list_models(request: Request):
        preds: dict[str, Predictor] = request.app.state.predictors
        return {
            "default": cfg.default,
            "models": [{"id": p.cfg.id, "label": p.cfg.label, "ready": p.ready} for p in preds.values()],
        }

    @app.post("/predict")
    async def predict(request: Request):
        declared = request.headers.get("content-length")
        if declared and declared.isdigit() and int(declared) > MAX_BYTES + 64 * 1024:
            return _error(413, "Dosya 10 MB'tan büyük olamaz.")

        form = await request.form()
        upload = form.get("file")
        if upload is None or isinstance(upload, str):
            return _error(400, "Lütfen bir röntgen görüntüsü seçin.")

        model_id = form.get("model") or cfg.default
        preds: dict[str, Predictor] = request.app.state.predictors
        if not isinstance(model_id, str) or model_id not in preds:
            return _error(400, f"Bilinmeyen model: {model_id}")

        data = await upload.read()
        if len(data) > MAX_BYTES:
            return _error(413, "Dosya 10 MB'tan büyük olamaz.")
        if not data:
            return _error(400, "Dosya boş.")
        if not _is_image(data):
            return _error(415, "Geçersiz görüntü dosyası.")

        try:
            return await run_in_threadpool(preds[model_id].predict, data)
        except (UnidentifiedImageError, OSError):
            return _error(415, "Geçersiz görüntü dosyası.")
        except Exception:
            logging.getLogger("rontgenai").exception("predict failed")
            return _error(500, "Model çalışırken bir hata oluştu.")

    return app


app = create_app()
