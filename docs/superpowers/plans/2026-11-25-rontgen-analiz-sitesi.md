
# Röntgen Analiz Sitesi Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Türkçe, animasyonlu bir Next.js sitesi: göğüs röntgeni yüklenir, (şimdilik sahte) model 4 sınıftan birini, olasılıkları ve ısı haritasını döner, site bunu açıklamalı gösterir.

**Architecture:** `frontend/` altında Next.js App Router uygulaması. `/api/predict` route handler'ı `BACKEND_URL` varsa isteği gerçek backend'e iletir, yoksa saf TS ile yazılmış deterministik sahte modeli çalıştırır. Saf mantık (`src/lib/*`) Vitest ile test edilir, arayüz tarayıcıda doğrulanır.

**Tech Stack:** Next.js (create-next-app@latest, App Router, `src/`), TypeScript, Tailwind CSS v4, `motion`, `lucide-react`, Vitest.

**Spec:** `docs/superpowers/specs/2026-11-25-rontgen-analiz-sitesi-design.md`

## Global Constraints

- Arayüz metinleri Türkçe; kod, tanımlayıcılar, commit mesajları İngilizce.
- Sınıf anahtarları tam olarak: `normal`, `pneumonia`, `tuberculosis`, `covid19`.
- Kabul edilen dosyalar: `image/png`, `image/jpeg`, `image/webp`; en fazla 10 MB (10 * 1024 * 1024 bayt).
- Hata cevabı biçimi: `{ "error": "<Türkçe mesaj>" }`.
- Uyarı metni (birebir): "Bu bir ders projesidir, tıbbi tanı amacı taşımaz." Altbilgide ve her sonuç ekranında görünür.
- Sahte modelde `model_version` = `"mock-0.1"`; sonuç ekranında "Demo modu" etiketi.
- Uydurma istatistik yok; model metrikleri "Ekip tarafından eklenecek" yer tutucusu.
- Mor-pembe gradyan yok, emoji ikon yok (Lucide kullan).
- `prefers-reduced-motion` açıkken hareket yok (`MotionConfig reducedMotion="user"` + CSS).
- Metin kontrastı ≥ 4.5:1, görünür odak halkası, dokunma alanı ≥ 44×44 px.
- Analiz animasyonu cevap gelince biter; cevap ~2,5 sn'den uzun sürerse tarama döngüye girer.
- Yeni bağımlılık: yalnızca `motion`, `lucide-react`, `vitest` (dev). Başka bir şey eklenmez.

## Review Focus

1. Uzantısı `.png` ama içeriği resim olmayan dosya → backend/mock 415 "Geçersiz görüntü dosyası" döner; site çökmez, Türkçe hata gösterir. (Task 3: sihirli bayt kontrolü + test)
2. Gerçek backend kapalı / zaman aşımı → 502 "Model sunucusuna ulaşılamadı" ; site hata gösterir ve "Tekrar dene" sunar. (Task 3 test; Task 5 UI)
3. Analiz sürerken "Yeni analiz"e basmak veya ikinci dosya seçmek → eski isteğin cevabı yeni ekrana düşmez. (Task 4: `AbortController`; Task 5 kullanır)
4. Çok dikey/yatay röntgen → ısı haritası görüntüyle aynı kutuya `object-contain` ile oturur, kaymaz. (Task 5 tarayıcı kontrolü)
5. Backend `heatmap: null` döner → ısı haritası kontrolleri gizlenir, gerisi çalışır. (Task 4 test: `parsePredictResponse` null kabul eder)

---

## File Structure

```
frontend/
  src/
    lib/
      classes.ts          # ClassKey, CLASS_KEYS, CLASS_META (Türkçe ad, renk token'ı)
      site.ts             # SITE_NAME = "RöntgenAI", DISCLAIMER, TEAM/COURSE yer tutucular
      types.ts            # PredictResponse, PredictError
      validate-file.ts    # validateImageFile, sniffImageType (sihirli bayt)
      mock-model.ts       # hashBytes, mockPredict, buildMockHeatmap
      predict-client.ts   # predict(file, signal), parsePredictResponse
    content/
      diseases.ts         # DISEASES: Record<ClassKey, DiseaseInfo>
    app/
      layout.tsx, globals.css, page.tsx
      analiz/page.tsx
      hastaliklar/page.tsx
      hakkinda/page.tsx
      api/predict/route.ts
    components/
      layout/  SiteHeader.tsx, SiteFooter.tsx, Disclaimer.tsx, MotionProvider.tsx
      home/    Hero.tsx, XrayScan.tsx, HowItWorks.tsx, ConditionsGrid.tsx, ModelInfo.tsx
      analyze/ AnalyzeFlow.tsx, Dropzone.tsx, ScanningView.tsx, ResultView.tsx,
               ProbabilityBars.tsx, HeatmapViewer.tsx, DiseaseCard.tsx, CountUp.tsx
      ui/      Reveal.tsx, Button.tsx
  tests/      *.test.ts (Vitest)
```

---

### Task 1: Proje iskeleti, tema ve ortak yerleşim

**Files:**
- Create: `frontend/` (create-next-app), `frontend/vitest.config.ts`, `src/lib/site.ts`, `src/components/layout/*`, `src/components/ui/Reveal.tsx`, `src/components/ui/Button.tsx`
- Modify: `src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx` (geçici boş ana sayfa)
- Create (repo kökü): `.gitignore`, `README.md` (klasör düzeni + `BACKEND_URL` açıklaması)

**Interfaces:**
- Produces: `SITE_NAME`, `DISCLAIMER` (`src/lib/site.ts`); `<Reveal delay?: number>` (görünüme girince yukarı kayıp belirir); `<Button href? variant="primary"|"ghost">`; Tailwind token'ları: `bg`, `surface`, `border`, `fg`, `muted`, `accent`, `c-normal`, `c-pneumonia`, `c-tuberculosis`, `c-covid19`.

- [ ] **Step 1:** Repo kökünde `git init`; `npx create-next-app@latest frontend --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --yes`; `cd frontend && npm i motion lucide-react && npm i -D vitest`; `package.json`'a `"test": "vitest run"`.
- [ ] **Step 2:** `globals.css` içinde `@theme` token'ları: `--color-bg #0A0F1A`, `--color-surface #111827`, `--color-border #1F2A3C`, `--color-fg #E6EDF5`, `--color-muted #94A3B8`, `--color-accent #22D3EE`, `--color-c-normal #34D399`, `--color-c-pneumonia #FBBF24`, `--color-c-tuberculosis #F97316`, `--color-c-covid19 #818CF8`. `@media (prefers-reduced-motion: reduce)` ile tüm animation/transition süreleri 0.
- [ ] **Step 3:** `layout.tsx`: `lang="tr"`, Figtree + JetBrains Mono (`next/font/google`, `latin-ext` alt kümesi — Türkçe karakterler için), `MotionProvider` (`MotionConfig reducedMotion="user"`), `SiteHeader` (logo + Analiz / Hastalıklar / Hakkında, mobilde açılır menü), `SiteFooter` (ders/ekip yer tutucuları + `DISCLAIMER`), sayfa içeriği için `<main>` ve "İçeriğe atla" bağlantısı. Sayfa geçişi: `src/app/template.tsx` içinde 250 ms opaklık + 8 px yukarı kayma.
- [ ] **Step 4:** Doğrula: `npm run lint` ve `npm run build` hatasız; `npm run dev` ile `/` açılır, başlık ve altbilgi görünür, Türkçe karakterler (ğüşıöç) doğru fontla çizilir.
- [ ] **Step 5:** Commit: `chore: scaffold Next.js frontend with theme and layout`

---

### Task 2: Sınıf tanımları ve hastalık içerikleri

**Files:**
- Create: `src/lib/classes.ts`, `src/lib/types.ts`, `src/content/diseases.ts`
- Test: `tests/content.test.ts`

**Interfaces:**
- Produces:
  - `type ClassKey = 'normal' | 'pneumonia' | 'tuberculosis' | 'covid19'`; `CLASS_KEYS: readonly ClassKey[]` (bu sırayla).
  - `CLASS_META: Record<ClassKey, { label: string; anchor: string; colorVar: string }>` — label: "Normal", "Zatürre", "Tüberküloz", "COVID-19"; anchor: `normal`, `zature`, `tuberkuloz`, `covid-19`; colorVar: `var(--color-c-<key>)`.
  - `interface PredictResponse { prediction: ClassKey; confidence: number; probabilities: Record<ClassKey, number>; heatmap: string | null; model_version: string; processing_ms: number }`.
  - `interface DiseaseInfo { summary: string; xrayFindings: string[]; symptoms: string[]; whatToDo: string; }`; `DISEASES: Record<ClassKey, DiseaseInfo>`.

- [ ] **Step 1: Failing test**

```ts
import { CLASS_KEYS, CLASS_META } from '@/lib/classes';
import { DISEASES } from '@/content/diseases';
test('every class has meta and non-empty Turkish content', () => {
  expect(CLASS_KEYS).toEqual(['normal', 'pneumonia', 'tuberculosis', 'covid19']);
  for (const k of CLASS_KEYS) {
    expect(CLASS_META[k].label.length).toBeGreaterThan(0);
    expect(DISEASES[k].summary.length).toBeGreaterThan(40);
    expect(DISEASES[k].xrayFindings.length).toBeGreaterThanOrEqual(2);
    expect(DISEASES[k].symptoms.length).toBeGreaterThanOrEqual(2);
  }
});
```

- [ ] **Step 2:** `npm test` → FAIL (modül yok).
- [ ] **Step 3:** Dosyaları yaz. İçerik: genel sağlık bilgisi düzeyinde, sade Türkçe; "Normal" için "belirgin bulgu yok" anlatımı ve "şikâyetiniz sürerse doktora başvurun". Teşhis/tedavi önerisi yok, "doktora başvurun" yönlendirmesi var.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit: `feat: add class metadata and disease content`

---

### Task 3: Sahte model ve `/api/predict`

**Files:**
- Create: `src/lib/validate-file.ts`, `src/lib/mock-model.ts`, `src/app/api/predict/route.ts`
- Test: `tests/mock-model.test.ts`, `tests/validate-file.test.ts`, `tests/predict-route.test.ts`

**Interfaces:**
- Consumes: `ClassKey`, `CLASS_KEYS`, `PredictResponse` (Task 2).
- Produces:
  - `MAX_BYTES = 10 * 1024 * 1024`; `ACCEPTED_TYPES = ['image/png','image/jpeg','image/webp']`.
  - `validateImageFile(f: { type: string; size: number }): string | null` — Türkçe hata veya `null`. Mesajlar: tür → "Yalnızca PNG, JPG veya WEBP yükleyebilirsiniz.", boyut → "Dosya 10 MB'tan büyük olamaz.", boş → "Dosya boş."
  - `sniffImageType(bytes: Uint8Array): 'image/png'|'image/jpeg'|'image/webp'|null` (PNG `89 50 4E 47`, JPEG `FF D8 FF`, WEBP `RIFF....WEBP`).
  - `hashBytes(bytes: Uint8Array): number` (FNV-1a 32-bit).
  - `mockPredict(bytes: Uint8Array): PredictResponse` (gecikme yok; saf).
  - `buildMockHeatmap(seed: number): string` → `data:image/svg+xml;base64,...`, 512×512 viewBox, şeffaf zemin, akciğer bölgelerinde (x 25–45% ve 55–75%, y 30–75%) 1–3 radyal gradyan sıcak nokta.
  - Route: `POST(req: Request): Promise<Response>`.

- [ ] **Step 1: Failing tests**

```ts
// mock-model.test.ts
const png = (seed: number) => new Uint8Array([0x89,0x50,0x4e,0x47, seed, 1, 2, 3]);
test('deterministic', () => expect(mockPredict(png(1))).toEqual(mockPredict(png(1))));
test('probabilities sum to 1 and winner in range', () => {
  for (let s = 0; s < 50; s++) {
    const r = mockPredict(png(s));
    const sum = CLASS_KEYS.reduce((a, k) => a + r.probabilities[k], 0);
    expect(sum).toBeCloseTo(1, 6);
    expect(r.confidence).toBe(r.probabilities[r.prediction]);
    expect(r.confidence).toBeGreaterThanOrEqual(0.70);
    expect(r.confidence).toBeLessThanOrEqual(0.97);
    expect(r.model_version).toBe('mock-0.1');
    expect(r.heatmap).toMatch(/^data:image\/svg\+xml;base64,/);
  }
});
test('all four classes reachable', () => {
  const seen = new Set(Array.from({ length: 200 }, (_, s) => mockPredict(png(s)).prediction));
  expect(seen.size).toBe(4);
});

// validate-file.test.ts
test('rejects wrong type / too big / empty', () => {
  expect(validateImageFile({ type: 'application/pdf', size: 10 })).toMatch(/PNG, JPG veya WEBP/);
  expect(validateImageFile({ type: 'image/png', size: MAX_BYTES + 1 })).toMatch(/10 MB/);
  expect(validateImageFile({ type: 'image/png', size: 0 })).toMatch(/boş/);
  expect(validateImageFile({ type: 'image/jpeg', size: 1000 })).toBeNull();
});
test('sniffs magic bytes', () => {
  expect(sniffImageType(new Uint8Array([0xff,0xd8,0xff,0xe0]))).toBe('image/jpeg');
  expect(sniffImageType(new TextEncoder().encode('hello'))).toBeNull();
});

// predict-route.test.ts  (BACKEND_URL silinmiş/ayarlanmış olarak; mock gecikmesi için vi.useFakeTimers veya MOCK_DELAY_MS=0)
test('400 when no file');            // body: FormData boş → 400, error "Lütfen bir röntgen görüntüsü seçin."
test('415 when bytes are not an image'); // type image/png ama içerik "hello" → 415, "Geçersiz görüntü dosyası."
test('413 when over 10 MB');
test('200 mock response matches contract'); // prediction ∈ CLASS_KEYS, heatmap string
test('proxies to BACKEND_URL/predict');     // vi.stubGlobal('fetch') ile; çağrı URL'i `${BACKEND_URL}/predict`, cevap aynen döner
test('502 when backend unreachable');       // fetch reject → 502, "Model sunucusuna ulaşılamadı."
```

- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Uygula. `mockPredict`: tohum = `hashBytes`; kazanan = `CLASS_KEYS[seed % 4]`; güven = 0.70 + (tohumdan türetilen 0–1) × 0.27; kalan olasılık diğer üç sınıfa tohumdan türetilen ağırlıklarla bölünür. Route: `export const runtime = 'nodejs'`; formdan `file` al → `validateImageFile` → baytları `sniffImageType` ile doğrula → `BACKEND_URL` varsa aynı dosyayla `fetch(BACKEND_URL + '/predict', { method: 'POST', body: formData, signal: AbortSignal.timeout(30000) })`, durum kodu ve gövdeyi aynen ilet; yoksa `MOCK_DELAY_MS` (varsayılan 1000–2000 arası, tohumdan) bekle ve `mockPredict` döndür.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit: `feat: add mock model and /api/predict with backend proxy`

---

### Task 4: İstemci tarafı API çağrısı

**Files:**
- Create: `src/lib/predict-client.ts`
- Test: `tests/predict-client.test.ts`

**Interfaces:**
- Consumes: `PredictResponse`, `CLASS_KEYS`.
- Produces:
  - `parsePredictResponse(json: unknown): PredictResponse` — sözleşmeye uymayan cevapta `Error('Model beklenmeyen bir cevap döndürdü.')` fırlatır; `heatmap` yoksa `null` yapar.
  - `predict(file: File, signal?: AbortSignal): Promise<PredictResponse>` — `/api/predict`'e `FormData` gönderir; 2xx değilse gövdedeki `error` mesajıyla (yoksa "Analiz sırasında bir hata oluştu.") `Error` fırlatır; abort'ta `AbortError` olduğu gibi yayılır.

- [ ] **Step 1: Failing tests** — `parsePredictResponse` geçerli örneği döndürür; `heatmap` alanı eksik/`null` → `null`; `prediction: 'flu'` → hata; olasılıklarda eksik anahtar → hata. `predict` için `fetch` stub: 415 + `{error:'Geçersiz görüntü dosyası.'}` → aynı mesajla reject.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Uygula.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit: `feat: add typed predict client`

---

### Task 5: Analiz sayfası (`/analiz`)

**Files:**
- Create: `src/app/analiz/page.tsx`, `src/components/analyze/*`

**Interfaces:**
- Consumes: `predict`, `validateImageFile`, `CLASS_META`, `CLASS_KEYS`, `DISEASES`, `DISCLAIMER`, `Reveal`, `Button`.
- Produces: `AnalyzeFlow` (client) durum makinesi: `{ phase: 'idle' } | { phase: 'scanning'; file; previewUrl } | { phase: 'result'; previewUrl; result } | { phase: 'error'; previewUrl?; message }`.

- [ ] **Step 1:** `Dropzone`: sürükle-bırak + gizli `<input type=file accept="image/png,image/jpeg,image/webp">` + "Dosya seç" düğmesi, klavyeyle erişilebilir; sürüklemede kenarlık `accent` parlar ve `scale 1.01`; seçimde `validateImageFile`, hata varsa Türkçe mesaj (`role="alert"`).
- [ ] **Step 2:** `AnalyzeFlow`: seçimde `URL.createObjectURL` önizleme (değişince/unmount'ta `revokeObjectURL`), yeni `AbortController` (öncekini iptal et), `predict` çağrısı; tarama en az 1,2 sn gösterilir (sonuç erken gelse de), cevap gelince biter. Hata → `error` fazı, "Tekrar dene" ve "Başka görüntü seç".
- [ ] **Step 3:** `ScanningView`: önizleme görseli + üzerinde yukarı-aşağı süpüren camgöbeği çizgi (sonsuz döngü) + 3 adımlı durum metni (~700 ms aralıkla ilerler, son adımda bekler), `aria-live="polite"`.
- [ ] **Step 4:** `ResultView`: üstte `CLASS_META` rengiyle etiket + `CountUp` ile yüzde (0→değer, 900 ms) + `model_version` `mock-` ile başlıyorsa "Demo modu" rozeti; `ProbabilityBars` (4 çubuk, kazanan önce, genişlik 0→% animasyonu, sırayla 80 ms gecikme, her çubukta metin etiketi ve yüzde); `HeatmapViewer` (görsel ve ısı haritası aynı `relative` kutuda, ikisi de `object-contain`, ısı haritası `mix-blend-mode: screen`, aç/kapa anahtarı + 0–100 saydamlık kaydırıcısı, varsayılan %60; `heatmap === null` ise kontroller gizli); `DiseaseCard` (`DISEASES[prediction]`, `/hastaliklar#<anchor>` bağlantısı); `DISCLAIMER` kutusu; "Yeni analiz" düğmesi idle'a döner ve bekleyen isteği iptal eder.
- [ ] **Step 5:** Doğrula: `npm run build`; `npm run dev` ile tarayıcıda (a) PNG yükle → tarama → sonuç; (b) aynı dosya ikinci kez → aynı sonuç; (c) PDF → Türkçe hata; (d) tarama sırasında "Yeni analiz" → eski sonuç gelmez; (e) dikey ve yatay görselde ısı haritası görüntüyle hizalı; (f) 375 px genişlikte yatay kaydırma yok.
- [ ] **Step 6:** Commit: `feat: add analysis page with scanning and result views`

---

### Task 6: Ana sayfa

**Files:**
- Create: `src/components/home/*`
- Modify: `src/app/page.tsx`

**Interfaces:**
- Consumes: `CLASS_META`, `CLASS_KEYS`, `DISEASES` (özetin ilk cümlesi), `Reveal`, `Button`, `SITE_NAME`.

- [ ] **Step 1:** `XrayScan`: SVG ile stilize göğüs röntgeni (kaburgalar, omurga, iki akciğer lobu; röntgen beyazı düşük opaklık, hafif blur), üzerinde 4 sn'lik sonsuz tarama çizgisi ve çizginin geçtiği yerde hafif parlama. Dekoratif → `aria-hidden`.
- [ ] **Step 2:** `Hero`: solda başlık ("Göğüs röntgenini saniyeler içinde analiz edin" — kelime kelime belirir), bir cümle açıklama, "Röntgen Yükle" (`/analiz`) ve "Hastalıkları incele" düğmeleri; sağda `XrayScan`. Mobilde alt alta.
- [ ] **Step 3:** `HowItWorks` (3 adım, Lucide ikonları: Upload, Cpu, FileSearch), `ConditionsGrid` (4 kart, renk şeridi + ad + tek cümle, `/hastaliklar#anchor`), `ModelInfo` (veri seti / doğruluk / mimari için "Ekip tarafından eklenecek" yer tutucuları). Her bölüm `Reveal` ile.
- [ ] **Step 4:** Doğrula: build; tarayıcıda 1440 ve 375 px; işletim sisteminde "hareketi azalt" açıkken tarama çizgisi durur ve içerik görünür.
- [ ] **Step 5:** Commit: `feat: add animated home page`

---

### Task 7: Hastalıklar ve Hakkında sayfaları

**Files:**
- Create: `src/app/hastaliklar/page.tsx`, `src/app/hakkinda/page.tsx`

- [ ] **Step 1:** `/hastaliklar`: üstte 4 sınıfa sayfa içi bağlantılar; her sınıf için `id={anchor}` bölüm (renk şeridi, özet, röntgen bulguları, belirtiler, ne yapılmalı); `scroll-margin-top` sabit başlık yüksekliği kadar; sayfa sonunda `DISCLAIMER`. `metadata.title` her sayfada Türkçe.
- [ ] **Step 2:** `/hakkinda`: proje amacı, ekip (yer tutucu kartlar), teknoloji (Next.js, model: "Ekip tarafından eklenecek"), mimari şeması (Site → /api/predict → Model) basit kutu-ok olarak, uyarı.
- [ ] **Step 3:** Doğrula: build; `/analiz` sonucundaki "Daha fazla bilgi" bağlantısı doğru bölüme kayar ve başlık altında kalmaz.
- [ ] **Step 4:** Commit: `feat: add diseases and about pages`

---

### Task 8: Son doğrulama ve README

**Files:**
- Modify: `README.md`

- [ ] **Step 1:** `npm run lint && npm test && npm run build` → hepsi hatasız.
- [ ] **Step 2:** Tarayıcıda 375 / 768 / 1440 px ekran görüntüleri (ana sayfa, analiz-sonuç); konsol hatası yok; klavyeyle Tab ile tüm akış yapılabilir, odak halkası görünür.
- [ ] **Step 3:** README: çalıştırma (`cd frontend && npm i && npm run dev`), API sözleşmesi (spec 6.5'ten birebir), `BACKEND_URL` kullanımı, Vercel'e yükleme (Root Directory = `frontend`).
- [ ] **Step 4:** Commit: `docs: add README with API contract and setup`

> Spec 8'deki "örnek görselle dene" özelliği bu planda yok: lisansı uygun röntgen bulunmadıkça atlanır, ekip veri setinden örnek verince ayrı bir küçük iş olarak eklenir.
