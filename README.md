# RöntgenAI — Göğüs Röntgeni Analiz Sitesi

Ders projesi. Kullanıcı bir göğüs röntgeni yükler ve modeli seçer (**ResNet50** ya da **DenseNet121**); model **Normal, Zatürre, Tüberküloz, COVID-19** sınıflarından birini ve tüm sınıfların olasılıklarını döner. Site sonucu açıklamalı gösterir.

> Bu bir ders projesidir, tıbbi tanı amacı taşımaz.

## Klasörler

| Klasör | İçerik | Sorumlu |
|---|---|---|
| `frontend/` | Next.js sitesi | Site ekibi |
| `backend/` | FastAPI + PyTorch: ResNet50 ve DenseNet121 ([backend/README.md](backend/README.md)) | Model ekibi |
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

## Backend'i çalıştırma

```bash
cd backend
python -m venv .venv && .venv\Scripts\activate      # macOS/Linux: source .venv/bin/activate
pip install -r requirements-dev.txt --extra-index-url https://download.pytorch.org/whl/cpu
python -m uvicorn app.main:app --port 8000
```

Model dosyaları `backend/weights/resnet50.pt` ve `backend/weights/densenet121.pt` (git'e eklenmez; deponun [Releases](https://github.com/eness2606/rontgen-analiz/releases/tag/modeller-v1) bölümünden indirin ya da proje klasöründe `gh release download modeller-v1 -R eness2606/rontgen-analiz -D backend/weights` çalıştırın). Sınıf sırası ve ön işleme `backend/models.json` içinde. Ayrıntılar: [backend/README.md](backend/README.md).

## API sözleşmesi

Site, görüntüyü kendi `/api/predict` adresine gönderir. `BACKEND_URL` tanımlıysa bu istek olduğu gibi **`BACKEND_URL/predict`** adresine iletilir. Model listesi de aynı şekilde `BACKEND_URL/models` adresinden alınır. Backend'in sağlaması gerekenler:

**`POST /predict`** — `multipart/form-data`: **`file`** (PNG / JPG / WEBP, en fazla 10 MB) ve **`model`** (`resnet50` ya da `densenet121`; kullanıcının analiz sayfasında seçtiği model)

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
  "heatmap": null,
  "model_version": "resnet50-v1",
  "model": "resnet50",
  "processing_ms": 840
}
```

- Sınıf anahtarları sabittir: `normal`, `pneumonia`, `tuberculosis`, `covid19`.
- `confidence` ve olasılıklar 0 ile 1 arasında sayılardır; `confidence` = kazanan sınıfın olasılığı.
- `heatmap` isteğe bağlıdır; backend şu an `null` döner ve site ısı haritası göstermez. Alan ileride Grad-CAM açılabilsin diye sözleşmede duruyor (`backend/models.json` → `"heatmap": true`).
- `model_version`, `model` ve `processing_ms` bilgi amaçlıdır; gönderilmezse site çalışmaya devam eder.
- **`GET /models`** hangi modellerin sunulduğunu bildirir: `{ "default": "resnet50", "models": [{ "id": "resnet50", "label": "ResNet50", "ready": true }, ...] }`. Site model seçiciyi bundan kurar; `ready: false` olan model "demo" etiketiyle görünür.
- Hata durumunda 4xx/5xx kodu ve `{ "error": "Türkçe hata mesajı" }` dönün; site mesajı kullanıcıya aynen gösterir. FastAPI'nin `HTTPException` ile ürettiği `{ "detail": "..." }` da çalışır. 4xx hatalarda site "Tekrar dene" göstermez, 5xx ve bağlantı hatalarında gösterir.
- Backend 60 saniyede cevap vermezse veya ulaşılamazsa site "Model sunucusuna ulaşılamadı." der.

Bu sözleşmeyi uygulayan backend `backend/` klasöründe hazır.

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
- `frontend/src/components/home/ModelInfo.tsx` — veri seti ve test doğruluğu
- `frontend/src/content/diseases.ts` — hastalık metinleri (ekipçe gözden geçirilmeli)
