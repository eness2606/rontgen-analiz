# RöntgenAI — Backend

FastAPI + PyTorch. İki model sunar: **ResNet50** ve **DenseNet121**. Site hangi modelin yorumlayacağını her istekte seçer. İstenirse seçilen modelin son evrişim katmanından **Grad-CAM** ısı haritası da üretilir; site şu an ısı haritası göstermediği için `models.json`'da kapalıdır (`"heatmap": false`, cevapta `heatmap: null`).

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
python -m uvicorn app.main:app --port 8000
```

Sonra `frontend/.env.local` içine:

```
BACKEND_URL=http://localhost:8000
```

ve siteyi (`npm run dev`) yeniden başlatın. Tarayıcıda API belgeleri: http://localhost:8000/docs

## Modelleri eklemek

1. Eğitilmiş dosyaları deponun [Releases](https://github.com/eness2606/rontgen-analiz/releases/tag/modeller-v1) bölümünden indirip şuraya koyun (proje klasöründe `gh release download modeller-v1 -R eness2606/rontgen-analiz -D backend/weights` komutu ikisini birden indirir):
   - `backend/weights/resnet50.pt`
   - `backend/weights/densenet121.pt`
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

## Kurulu modellerin doğrulaması

Ekibin `model_paketi.zip` dosyasındaki modeller (`state_dict`, güvenli `weights_only` modunda açılıyor) kuruldu. `tahmin.py` ile karşılaştırma, paketteki 12 etiketli test görüntüsünde:

| Model | Doğru | `tahmin.py` ile en büyük olasılık farkı | Ortalama süre (Grad-CAM dahil, CPU) |
|---|---|---|---|
| ResNet50 | 12 / 12 | 0,0001 (yuvarlama) | ~0,2 sn |
| DenseNet121 | 11 / 12 (`covid19_2` → Zatürre) | 0,0001 (yuvarlama) | ~0,2 sn |

**Dikkat — veri seti dışı görüntüler:** Sitedeki Wikimedia röntgenlerinde (başka hastane / cihaz) modeller yüksek güvenle yanılabiliyor; örneğin yetişkin bir *normal* röntgene iki model de %99,8+ "COVID-19" diyor. Paketteki Normal ve Zatürre görüntüleri çocuk röntgeni, COVID-19 ve Tüberküloz görüntüleri yetişkin röntgeni; model bu farkı bir kestirme olarak öğrenmiş olabilir. Raporda "sınırlılıklar" başlığına yazmaya değer. Sitenin "Örnek röntgenle deneyin" görüntüleri bu yüzden paketin kendi test görüntülerinden seçildi.

## `models.json` — mutlaka kontrol edin

```json
"resnet50": {
  "classes": ["covid19", "normal", "pneumonia", "tuberculosis"],
  "input_size": 224,
  "mean": [0.485, 0.456, 0.406],
  "std": [0.229, 0.224, 0.225],
  "target_layer": "layer4",
  "grayscale": true,
  "pre_resize": 256,
  "heatmap": false
}
```

- **`classes` — en önemli ayar.** Modelin 0., 1., 2., 3. çıkışının hangi sınıf olduğu. torchvision `ImageFolder` ile eğittiyseniz sıra **klasör adlarının alfabetik sırasıdır** (`train_dataset.class_to_idx` ile görebilirsiniz). Örneğin klasörleriniz `COVID19, NORMAL, PNEUMONIA, TUBERCULOSIS` ise varsayılan sıra doğrudur. Anahtarlar şu dördü olmalı: `normal`, `pneumonia`, `tuberculosis`, `covid19`. **Sıra yanlışsa model çalışır ama yanlış hastalığı söyler.**
- `input_size`: eğitimde kullandığınız görüntü boyutu.
- `mean` / `std`: eğitimdeki `transforms.Normalize` değerleri. Normalize kullanmadıysanız `[0,0,0]` ve `[1,1,1]` yazın.
- `target_layer`: Grad-CAM katmanı. Varsayılanlar (`layer4`, `features`) torchvision modelleri için doğrudur.
- `grayscale`: eğitimde `transforms.Grayscale(3)` kullanıldıysa `true` (ekibin modelleri için öyle).
- `pre_resize`: her yüklenen görüntü önce bu boyuta (256×256, veri setinin görüntü boyutu) getirilir, sonra `input_size`'a. Telefon fotoğrafı ya da büyük tarama da modele eğitim verisiyle aynı biçimde ulaşır. Kapatmak için `null` yazın.
- `heatmap`: `true` yapılırsa Grad-CAM ısı haritası üretilir (`target_layer` katmanından). Kapalıyken analiz yaklaşık iki kat hızlıdır.
- `version`: sonuç ekranında görünen sürüm adı (ör. `resnet50-epoch20`).

Ön işleme (`tests/test_preprocess.py` bunu doğrular): `Grayscale(3)` → `Resize((256, 256))` → **kırpmadan** `Resize((224, 224))` → `ToTensor` → `Normalize`. 256×256'lık veri seti görüntülerinde ilk adım hiçbir şey değiştirmez, yani sonuçlar eğitimdeki test dönüşümüyle aynıdır. Kırpma olmadığı için ısı haritası yüklenen görüntünün tamamıyla hizalanır. Yeni bir model `Resize(256) + CenterCrop(224)` ile eğitilirse `app/inference.py` → `to_tensor` fonksiyonunu ona göre değiştirin.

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

Yükleyici dosyaları önce güvenli modda (`weights_only=True`, kod çalıştırmaz) açar. Yalnızca "tüm model" biçimindeki dosyalar tam pickle ile açılır ve içlerinde kod çalıştırabilir; bunları yalnızca ekibinizin ürettiği dosyalar için kullanın.
