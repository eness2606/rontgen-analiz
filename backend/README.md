# RöntgenAI — Backend

FastAPI + PyTorch. İki model sunar: **ResNet50** ve **DenseNet121**. Site hangi modelin yorumlayacağını her istekte seçer. Isı haritası, seçilen modelin son evrişim katmanından **Grad-CAM** ile üretilir.

Model dosyası yoksa o model **demo modunda** cevap verir (aynı görüntüye hep aynı sahte sonuç, `model_version: "mock-<model>"`). Sunucu çökmez; site "demo" etiketi gösterir.

## Kurulum

Python 3.10+ gerekir.

```bash
cd backend
python -m venv .venv
# Windows:      .venv\Scripts\activate
# macOS/Linux:  source .venv/bin/activate
pip install -r requirements-dev.txt --extra-index-url https://download.pytorch.org/whl/cpu
```

`--extra-index-url` ile PyTorch'un küçük CPU sürümü kurulur (~200 MB). GPU gerekmez.

## Çalıştırma

```bash
uvicorn app.main:app --port 8000
```

Sonra `frontend/.env.local` içine:

```
BACKEND_URL=http://localhost:8000
```

ve siteyi (`npm run dev`) yeniden başlatın. Tarayıcıda API belgeleri: http://localhost:8000/docs

## Modelleri eklemek

1. Eğitilmiş dosyaları şuraya koyun:
   - `backend/weights/resnet50.pth`
   - `backend/weights/densenet121.pth`
2. `models.json` içindeki ayarları eğitimde kullandıklarınızla eşleştirin (aşağıda).
3. Sunucuyu yeniden başlatın. Açılışta her model için `yüklendi` ya da hata satırı görünür. `GET /models` ile `"ready": true` olduğunu kontrol edin.

Kabul edilen dosya biçimleri (hepsi otomatik tanınır):

| Nasıl kaydettiniz | Örnek |
|---|---|
| Yalnızca ağırlıklar | `torch.save(model.state_dict(), "resnet50.pth")` |
| Checkpoint sözlüğü | `torch.save({"epoch": 10, "model_state_dict": model.state_dict()}, ...)` (`state_dict` / `model` anahtarları da olur) |
| Tüm model | `torch.save(model, "resnet50.pth")` |

`nn.DataParallel` ile eğittiyseniz anahtarlardaki `module.` ön eki otomatik silinir.

Modelin son katmanı torchvision'daki gibi olmalı: ResNet50'de `model.fc = nn.Linear(2048, 4)`, DenseNet121'de `model.classifier = nn.Linear(1024, 4)`. Başka bir baş (ör. `nn.Sequential(Dropout, Linear)`) kullandıysanız "tüm model" biçiminde kaydedin ya da `app/loader.py` → `build_arch` içinde aynı başı kurun.

## `models.json` — mutlaka kontrol edin

```json
"resnet50": {
  "classes": ["covid19", "normal", "pneumonia", "tuberculosis"],
  "input_size": 224,
  "mean": [0.485, 0.456, 0.406],
  "std": [0.229, 0.224, 0.225],
  "target_layer": "layer4"
}
```

- **`classes` — en önemli ayar.** Modelin 0., 1., 2., 3. çıkışının hangi sınıf olduğu. torchvision `ImageFolder` ile eğittiyseniz sıra **klasör adlarının alfabetik sırasıdır** (`train_dataset.class_to_idx` ile görebilirsiniz). Örneğin klasörleriniz `COVID19, NORMAL, PNEUMONIA, TUBERCULOSIS` ise varsayılan sıra doğrudur. Anahtarlar şu dördü olmalı: `normal`, `pneumonia`, `tuberculosis`, `covid19`. **Sıra yanlışsa model çalışır ama yanlış hastalığı söyler.**
- `input_size`: eğitimde kullandığınız görüntü boyutu.
- `mean` / `std`: eğitimdeki `transforms.Normalize` değerleri. Normalize kullanmadıysanız `[0,0,0]` ve `[1,1,1]` yazın.
- `target_layer`: Grad-CAM katmanı. Varsayılanlar (`layer4`, `features`) torchvision modelleri için doğrudur.
- `version`: sonuç ekranında görünen sürüm adı (ör. `resnet50-epoch20`).

Ön işleme: görüntü RGB'ye çevrilir ve **kırpmadan** `input_size × input_size` boyutuna getirilir; ısı haritası böylece yüklenen görüntünün tamamıyla hizalanır. Eğitimde `Resize(256) + CenterCrop(224)` kullandıysanız sonuçlar biraz farklı olabilir; o durumda `app/inference.py` → `to_tensor` fonksiyonunu eğitimdeki dönüşümle değiştirin.

## API

**`GET /models`**

```json
{ "default": "resnet50",
  "models": [ { "id": "resnet50", "label": "ResNet50", "ready": true },
              { "id": "densenet121", "label": "DenseNet121", "ready": false } ] }
```

**`POST /predict`** — `multipart/form-data`: `file` (PNG/JPG/WEBP, ≤ 10 MB), `model` (`resnet50` | `densenet121`, boşsa `default`)

```json
{
  "prediction": "pneumonia",
  "confidence": 0.9123,
  "probabilities": { "normal": 0.03, "pneumonia": 0.9123, "tuberculosis": 0.0277, "covid19": 0.03 },
  "heatmap": "data:image/png;base64,...",
  "model_version": "resnet50-v1",
  "model": "resnet50",
  "processing_ms": 312
}
```

Hatalar `{ "error": "Türkçe mesaj" }` biçimindedir: 400 (dosya yok, bilinmeyen model), 413 (10 MB üstü), 415 (görüntü değil), 500 (model hatası).

**`GET /health`** → `{ "status": "ok" }`

## Testler

```bash
pytest -q
```

Testler gerçek ağırlık beklemez: rastgele ağırlıklı ResNet50 / DenseNet121 dosyalarını üç kayıt biçiminde üretip yükleme, tahmin, Grad-CAM ve API'yi uçtan uca dener.

## Ortam değişkenleri

| Değişken | Ne işe yarar |
|---|---|
| `MODELS_CONFIG` | Başka bir `models.json` yolu |
| `ALLOWED_ORIGINS` | Tarayıcı API'yi doğrudan çağıracaksa izin verilen adresler (virgülle). Site Next.js üzerinden çağırdığı için normalde gerekmez. |

## Güvenlik notu

"Tüm model" biçimindeki `.pth` dosyaları pickle ile açılır ve içlerinde kod çalıştırabilir. Yalnızca ekibinizin ürettiği dosyaları yükleyin.
