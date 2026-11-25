# RöntgenAI — Göğüs Röntgeni Analiz Sitesi

Ders projesi. Kullanıcı bir göğüs röntgeni yükler; model **Normal, Zatürre, Tüberküloz, COVID-19** sınıflarından birini, olasılıkları ve bir ısı haritasını döner.

> Bu bir ders projesidir, tıbbi tanı amacı taşımaz.

## Klasörler

| Klasör | İçerik | Sorumlu |
|---|---|---|
| `frontend/` | Next.js sitesi | Site ekibi |
| `backend/` | Model + API (henüz yok) | Model ekibi |
| `docs/` | Tasarım belgesi ve uygulama planı | — |

## Çalıştırma

```bash
cd frontend
npm install
npm run dev     # http://localhost:3000
```

Backend yoksa site sahte (demo) bir modelle çalışır. Gerçek backend'e bağlamak için `frontend/.env.local` içine `BACKEND_URL` yazın (ayrıntı aşağıda).
