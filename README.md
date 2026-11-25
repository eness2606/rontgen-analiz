# RöntgenAI — Göğüs Röntgeni Analiz Sitesi

Ders projesi. Kullanıcı bir göğüs röntgeni yükler; model **Normal, Zatürre, Tüberküloz, COVID-19** sınıflarından birini, tüm sınıfların olasılıklarını ve bir ısı haritasını döner. Site sonucu açıklamalı gösterir.

> Bu bir ders projesidir, tıbbi tanı amacı taşımaz.

## Klasörler

| Klasör | İçerik | Sorumlu |
|---|---|---|
| `frontend/` | Next.js sitesi | Site ekibi |
| `backend/` | Model + API (henüz yok) | Model ekibi |
| `docs/superpowers/` | Tasarım belgesi ve uygulama planı | — |

## Siteyi çalıştırma

Gerekenler: Node.js 22+

```bash
cd frontend
npm install
npm run dev       # http://localhost:3000
```

Diğer komutlar:

```bash
npm test          # birim testleri (Vitest)
npm run lint
npm run build
```

Backend yokken site **demo modunda** çalışır: sahte bir model, aynı görüntüye her zaman aynı sonucu verir ve sonuç ekranında "Demo modu" etiketi görünür.

## Backend ekibi için: API sözleşmesi

Site, görüntüyü kendi `/api/predict` adresine gönderir. `BACKEND_URL` tanımlıysa bu istek olduğu gibi **`BACKEND_URL/predict`** adresine iletilir. Yani backend'in tek yapması gereken şu uç noktayı sağlamak:

**`POST /predict`** — `multipart/form-data`, alan adı **`file`** (PNG / JPG / WEBP, en fazla 10 MB)

Başarılı cevap (200):

```json
{
  "prediction": "pneumonia",
  "confidence": 0.92,
  "probabilities": {
    "normal": 0.03,
    "pneumonia": 0.92,
    "tuberculosis": 0.02,
    "covid19": 0.03
  },
  "heatmap": "data:image/png;base64,....",
  "model_version": "resnet50-v1",
  "processing_ms": 840
}
```

- Sınıf anahtarları sabittir: `normal`, `pneumonia`, `tuberculosis`, `covid19`.
- `confidence` ve olasılıklar 0 ile 1 arasında sayılardır; `confidence` = kazanan sınıfın olasılığı.
- `heatmap` isteğe bağlıdır (`null` olabilir). Doluysa **orijinal görüntüyle aynı en-boy oranında** bir görsel olmalı (ör. Grad-CAM). Site bunu röntgenin üzerine bindirir; şeffaf veya siyah zeminli olması en iyisidir. Bir URL, `data:` URL ya da başında `data:` olmayan düz base64 metni olabilir (düz base64 PNG kabul edilir).
- `model_version` ve `processing_ms` bilgi amaçlıdır; gönderilmezse site çalışmaya devam eder.
- Hata durumunda 4xx/5xx kodu ve `{ "error": "Türkçe hata mesajı" }` dönün; site mesajı kullanıcıya aynen gösterir. FastAPI'nin `HTTPException` ile ürettiği `{ "detail": "..." }` da çalışır. 4xx hatalarda site "Tekrar dene" göstermez, 5xx ve bağlantı hatalarında gösterir.
- Backend 60 saniyede cevap vermezse veya ulaşılamazsa site "Model sunucusuna ulaşılamadı." der.

FastAPI ile en basit iskelet:

```python
from fastapi import FastAPI, UploadFile

app = FastAPI()

@app.post("/predict")
async def predict(file: UploadFile):
    image_bytes = await file.read()
    # ... modeli çalıştır ...
    return {
        "prediction": "normal",
        "confidence": 0.91,
        "probabilities": {"normal": 0.91, "pneumonia": 0.05, "tuberculosis": 0.02, "covid19": 0.02},
        "heatmap": None,
        "model_version": "v1",
        "processing_ms": 120,
    }
```

## Siteyi gerçek backend'e bağlama

Yerelde: `frontend/.env.local` dosyası oluşturun.

```
BACKEND_URL=http://localhost:8000
```

İstek sunucu tarafından iletildiği için backend'de CORS ayarı gerekmez.

3,5 MB'tan büyük görseller tarayıcıda uzun kenarı 2048 px olacak şekilde küçültülüp JPEG olarak gönderilir (Vercel'in 4,5 MB istek sınırı yüzünden). Ücretsiz sunucularda (Render, HF Spaces) backend ilk istekte geç uyanabilir; sunumdan önce bir analiz yapıp ısıtın.

## Yayınlama (Vercel)

1. Repoyu Vercel'e bağlayın, **Root Directory** olarak `frontend` seçin.
2. Backend yayındaysa Vercel'de `BACKEND_URL` ortam değişkenini tanımlayın. Tanımlamazsanız site demo modunda yayınlanır.

## Doldurulacak yer tutucular

- `frontend/src/lib/site.ts` — site adı, ders adı, ekip üyeleri
- `frontend/src/components/home/ModelInfo.tsx` — veri seti, model mimarisi, test doğruluğu
- `frontend/src/content/diseases.ts` — hastalık metinleri (ekipçe gözden geçirilmeli)
