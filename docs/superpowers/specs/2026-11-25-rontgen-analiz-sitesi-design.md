# Röntgen Analiz Sitesi — Tasarım Belgesi

Tarih: 2026-11-25
Durum: Onay bekliyor

## 1. Amaç ve neden

Bir biyomedikal ders ödevi için Türkçe bir web sitesi. Kullanıcı bir göğüs röntgeni yükler, model görüntüyü dört sınıftan birine ayırır, site sonucu açıklamalı ve görsel olarak gösterir.

- Sınıflar: **Normal**, **Zatürre (Pneumonia)**, **Tüberküloz (Tuberculosis)**, **COVID-19**.
- İş bölümü: Site (frontend) bizde. Model ve backend ekip arkadaşlarında, henüz yazılmadı. GitHub reposunu da ekip arkadaşı açacak.
- Hedef kitle: Ödevi değerlendirecek hoca ve sınıf. Site sunumda canlı gösterilecek.
- Kullanıcının isteği: "Güzel, animasyonlu bir site", tek HTML dosyası değil, gerçek bir site.

## 2. Hedefler

1. Röntgen yükle → analiz animasyonu → sonuç akışı uçtan uca çalışır.
2. Sonuç ekranında şunlar var: tahmin edilen sınıf ve güven yüzdesi, dört sınıfın olasılık çubukları, röntgen üzerinde açılıp kapatılabilen ısı haritası ve hastalık açıklaması.
3. Backend olmadan da tam çalışır: sahte (mock) model gerçekçi cevaplar üretir.
4. Backend hazır olunca tek bir ortam değişkeniyle gerçek modele bağlanır. Frontend kodunda değişiklik gerekmez.
5. Animasyonlar etkileyici ama işi yavaşlatmayan düzeydedir. `prefers-reduced-motion` açıkken sade hâle döner.
6. Telefon, tablet ve masaüstünde düzgün görünür (375 / 768 / 1024 / 1440 px).
7. Vercel'e yüklenip hocaya link olarak verilebilir.

## 3. Hedef olmayanlar

- Model eğitimi ve gerçek backend (ekip arkadaşlarının işi).
- Kullanıcı hesabı, giriş, geçmiş analizlerin saklanması, veritabanı.
- DICOM dosya desteği (yalnızca PNG / JPG / WEBP).
- İngilizce sürüm.
- Koyu/açık tema anahtarı (site tek, koyu temalı tasarlanıyor; bkz. 6.3).

## 4. Kaçınılacaklar (çalışsa bile başarısızlık sayılır)

- Siteyi gerçek bir tanı ürünü gibi göstermek. Her sonuç ekranında ve altbilgide "Bu bir ders projesidir, tıbbi tanı amacı taşımaz" uyarısı görünür.
- Uydurma istatistikler ("%99 doğruluk", "10.000 hasta"). Model metrikleri ekipten gerçek sayılar gelene kadar açıkça "yakında" / yer tutucu olarak kalır.
- Yapay zekâ sitelerine özgü mor-pembe gradyanlar, emoji ikonlar, şablon gibi görünen kart ızgaraları.
- Kullanıcıyı bekleten animasyonlar. Analiz animasyonu en fazla ~2,5 sn sürer ve cevap gelince biter. Gerçek backend daha yavaşsa animasyon döngüye girer.

## 5. Yaklaşımlar

| Yaklaşım | Artısı | Eksisi |
|---|---|---|
| **A) Next.js + TS + Tailwind + Motion** (seçilen) | Sahte API aynı projede (`/api/predict`); Vercel'e tek tıkla yüklenir; kurulu skill'lerin çoğu bu yapıya göre | Vite'tan biraz daha kalabalık proje yapısı |
| B) React + Vite + TS + Tailwind | Hafif ve hızlı | Sahte API'nin site koduna gömülmesi gerekir; bu projede belirgin bir avantajı yok |
| C) A'nın sinematik, kaydırmayla ilerleyen hâli | Çok etkileyici | Yaklaşık iki kat iş; asıl işlev olan analiz akışı gölgede kalır |

Kullanıcı **A**'yı seçti. C'den yalnızca ana sayfa girişine ölçülü bir dokunuş alınır.

## 6. Tasarım

### 6.1 Teknoloji

- Next.js (App Router) + TypeScript + Tailwind CSS.
- Animasyon: `motion` (Framer Motion) kütüphanesi. Ek ağır kütüphane (Three.js, GSAP) kullanılmaz.
- İkonlar: Lucide.
- Yazı tipleri: Figtree (metin ve başlıklar) + JetBrains Mono (yüzdeler ve teknik etiketler). Kaynak: `next/font/google`.
- Konum: Repo kökünde `frontend/` klasörü. Ekip arkadaşlarının backend'i `backend/` klasörüne girecek. Repo açılana kadar yerelde `git init` ile çalışılır, sonra uzak repo eklenir.

### 6.2 Sayfalar

**`/` Ana sayfa**
1. Hero: Koyu zeminde bir göğüs röntgeni silueti. Üzerinden yavaşça camgöbeği (cyan) bir tarama çizgisi geçer. Başlık, kısa açıklama ve "Röntgen Yükle" düğmesi.
2. Nasıl çalışır: Üç adım (Yükle → Model analiz eder → Sonucu incele). Sayfa kaydırıldıkça sırayla belirir.
3. Tanınan durumlar: Dört sınıfın kısa tanıtımı, her biri kendi renk etiketiyle. Tıklanınca `/hastaliklar#...` bölümüne gider.
4. Model hakkında: Veri seti ve doğruluk gibi bilgiler için yer tutucu ("Ekip tarafından eklenecek").
5. Altbilgi: Ders adı, ekip, uyarı metni.

```
┌──────────────────────────────────────────────┐
│ ◉ RöntgenAI     Analiz  Hastalıklar  Hakkında │
├──────────────────────────────────────────────┤
│                         ┌────────────┐       │
│  Göğüs röntgeninizi     │  ░░▓▓░░    │       │
│  saniyeler içinde       │ ░▓    ▓░   │ ← tarama
│  analiz edin            │═══════════ │   çizgisi
│                         │ ░▓    ▓░   │       │
│  [ Röntgen Yükle → ]    └────────────┘       │
└──────────────────────────────────────────────┘
```

**`/analiz` Analiz sayfası** (sitenin kalbi, üç durum)
1. *Yükleme:* Sürükle-bırak alanı ve "dosya seç" seçeneği. Dosya türü (PNG/JPG/WEBP) ve boyutu (≤ 10 MB) denetlenir, hatalar Türkçe gösterilir. Yüklenen görselin önizlemesi çıkar.
2. *Analiz ediliyor:* Röntgenin üzerinden tarama çizgisi geçer. Altında adım adım ilerleyen bir durum metni görünür ("Görüntü işleniyor → Model çalışıyor → Isı haritası oluşturuluyor").
3. *Sonuç:*
   - Büyük etiket: tahmin edilen sınıf ve güven yüzdesi. Yüzde sayarak yükselir.
   - Dört sınıfın olasılık çubukları, soldan dolarak gelir.
   - Röntgen ve üzerinde ısı haritası. Aç/kapa düğmesi ve saydamlık kaydırıcısı var.
   - Hastalık kartı: ne olduğu, röntgende tipik bulgular, sık belirtiler, ne yapılmalı. Ayrıntı için `/hastaliklar` bağlantısı.
   - Uyarı kutusu ve "Yeni analiz" düğmesi.

```
┌───────────────────────┬──────────────────────┐
│  [röntgen + ısı       │  ZATÜRRE      %92    │
│   haritası]           │  ─────────────────   │
│                       │  Zatürre   ████████░ │
│  Isı haritası [●]     │  COVID-19  █░░░░░░░░ │
│  Saydamlık  ──●───    │  Tüberküloz░░░░░░░░░ │
│                       │  Normal    ░░░░░░░░░ │
├───────────────────────┴──────────────────────┤
│  Zatürre nedir? · Röntgen bulguları · ...    │
│  ⚠ Bu bir ders projesidir, tanı değildir.    │
└──────────────────────────────────────────────┘
```

**`/hastaliklar` Hastalıklar sayfası**
Dört durumun her biri için bir bölüm: tanım, röntgendeki tipik görünüm, belirtiler, ne zaman doktora gidilmeli. Sayfa içi bağlantılar (`#normal`, `#zature`, `#tuberkuloz`, `#covid-19`).

**`/hakkinda` Hakkında sayfası**
Projenin amacı, ekip üyeleri (yer tutucu isimler), kullanılan teknoloji, model ve veri seti bilgisi (yer tutucu), uyarı.

### 6.3 Görsel dil

- Kavram: "Radyoloji okuma odası". Koyu lacivert-siyah zemin (≈ `#0A0F1A`), röntgen beyazı metin, vurgu rengi camgöbeği (≈ `#22D3EE`). Röntgen görüntüleri bu zeminde doğal görünür.
- Sınıf renkleri, her yerde aynı: Normal yeşil, Zatürre amber, Tüberküloz turuncu-kırmızı, COVID-19 mavi-mor. Renk tek başına anlam taşımaz, her zaman yanında metin etiketi bulunur.
- Metin kontrastı en az 4.5:1. Görünür odak halkaları, klavyeyle gezilebilirlik, en az 44×44 px dokunma alanı.
- Hover geçişleri 150–300 ms.

### 6.4 Animasyonlar

| Yer | Animasyon |
|---|---|
| Ana sayfa hero | Röntgen üzerinde sürekli, yavaş tarama çizgisi; başlık kelime kelime belirir |
| Bölümler | Kaydırınca yumuşak yukarı kayma ve belirme |
| Yükleme alanı | Dosya sürüklenince kenarlık parlar, alan hafifçe büyür |
| Analiz | Tarama çizgisi ve adım adım durum metni |
| Sonuç | Yüzde sayarak yükselir, olasılık çubukları dolar, ısı haritası yavaşça belirir, kartlar sırayla gelir |
| Sayfa geçişleri | Kısa geçiş animasyonu |

`prefers-reduced-motion` açıksa tüm hareketler kapanır, yalnızca anlık geçişler kalır.

### 6.5 API sözleşmesi (backend ekibiyle anlaşılacak)

`POST /api/predict` — `multipart/form-data`, alan adı `file`.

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
  "model_version": "mock-0.1",
  "processing_ms": 840
}
```

- Sınıf anahtarları sabittir: `normal`, `pneumonia`, `tuberculosis`, `covid19`.
- `heatmap` isteğe bağlıdır (`null` olabilir). Doluysa orijinal görüntüyle aynı en-boy oranında bir görsel olmalı. Site bunu röntgenin üzerine bindirir. Görselin şeffaf zeminli olması tercih edilir.
- Hata cevabı (4xx/5xx): `{ "error": "Türkçe hata mesajı" }`.

**Bağlantı mantığı:** Next.js'teki `/api/predict` rotası, `BACKEND_URL` ortam değişkeni tanımlıysa isteği olduğu gibi `BACKEND_URL/predict` adresine iletir. Tanımlı değilse sahte model çalışır. Böylece ekip arkadaşları backend'i bitirdiğinde frontend'de yalnızca bu değişken ayarlanır.

### 6.6 Sahte model

- Aynı görsel her zaman aynı sonucu verir: dosyanın özetinden (hash) türetilir. Böylece sunumda tutarlı davranır.
- Olasılıkların toplamı 1'dir. Kazanan sınıf %70–97 arasında güven alır.
- Isı haritası: Akciğer bölgelerinde bir-üç sıcak nokta içeren bir SVG `data:` görseli. Ek kütüphane gerektirmez.
- Gerçekçi gecikme: 1–2 sn.
- `model_version: "mock-0.1"`. Sonuç ekranında küçük bir "Demo modu" etiketi görünür, böylece sunumda sahte sonuç gerçek sanılmaz.

### 6.7 Hastalık içerikleri

Dört durum için Türkçe metinleri biz yazarız. Kaynak olarak WHO, Sağlık Bakanlığı ve benzeri genel sağlık bilgisi kullanılır. İçerik tek bir veri dosyasında (`content/diseases.ts`) tutulur ve hem sonuç kartı hem `/hastaliklar` sayfası buradan beslenir. Ekibin ve gerekirse hocanın metni gözden geçirmesi önerilir.

## 7. Kısıtlar

- Dil: Türkçe arayüz. Kod, değişken adları ve commit mesajları İngilizce.
- Backend yok. Her şey sahte modelle çalışmalı.
- Repo henüz yok. Yerel git ile başlanır, ekip arkadaşı repoyu açınca oraya gönderilir.
- Node 22 kurulu.

## 8. Uygulayıcıya bırakılanlar

- Site adı: Şimdilik çalışma adı "RöntgenAI". Tek bir sabitte tutulur, ekip istediği adı verebilir.
- Ders adı ve ekip üyeleri: Yer tutucu. Ekipten gelince doldurulur.
- Bileşenlerin dosya yapısı ve adlandırılması.
- Renk tonlarının ve boşlukların ince ayarı (6.3'teki çerçeve içinde).
- Hero'daki röntgen siluetinin nasıl üretileceği (SVG çizim veya lisansı uygun bir görsel).
- Örnek röntgen görselleri: Lisansı uygun (ör. Wikimedia Commons, kamu malı) bulunursa analiz sayfasına "örnek görselle dene" seçeneği eklenir. Bulunamazsa bu özellik atlanır ve ekip arkadaşlarının veri setinden örnek istenir.

## 9. Doğrulama

- `npm run build` ve `npm run lint` hatasız geçer.
- Tarayıcıda uçtan uca deneme yapılır: yükleme → analiz → sonuç. Hatalı dosya türünde ve 10 MB üstü dosyada Türkçe hata gösterilir.
- 375 px ve 1440 px genişlikte ekran görüntüsü alınarak kontrol edilir.
- Hareketi azaltma (reduced motion) ayarı açıkken site kullanılabilir kalır.
