# CLAUDE.md — Wealth Command Center & Life Roadmap (2026–2034)

## 1. Gambaran Proyek
Aplikasi web personal finance, portofolio realtime, dan *interactive life-roadmap* berbasis **Vanilla HTML5, CSS3, dan ES Modules JavaScript (tanpa build step / tanpa bundler)**. Di-host di **GitHub + Vercel**, dengan penyimpanan & sinkronisasi **Firebase (Google Auth + Firestore)** serta asisten AI **Gemini 3.5 Flash Lite** lewat Vercel Serverless Functions.

**Target Perangkat Utama:** iPhone 11 Pro Max (Safari iOS & PWA Standalone Mode), tetap responsif di desktop.
**Tema Visual:** Dark Glassmorphism / Wealth Command Center — futuristik, elegan, kontras tinggi, animasi ringan 60fps, dan tidak membosankan.

---

## 2. Tech Stack & Dependensi (CDN Only, Tanpa `npm build` Frontend)
- **Frontend:** HTML5, CSS3 (Custom Properties), Vanilla JS (`type="module"`).
- **UI & Visual (via CDN):**
  - **Mindmap Canvas:** `@panzoom/panzoom` (~4KB) + kartu HTML di atas layer garis SVG lengkung (*cubic bezier*).
  - **Grafik:** `Chart.js` (Net Worth projection, alokasi 3 keranjang dana, arus kas bulanan).
  - **Ikon & Font:** `Lucide Icons` (CDN) + font `-apple-system, BlinkMacSystemFont, "Plus Jakarta Sans", sans-serif`.
- **Backend & Cloud:**
  - **Firebase Modular SDK v10+ (CDN `gstatic.com/firebasejs`):** Google Auth + Firestore (dengan *offline persistence*).
  - **Vercel Serverless Functions (`/api`):** Node.js ESM (`export default async function handler(req, res)`).
- **Data Pasar Realtime:**
  - **Kripto (BTC, ETH, dll.):** Binance Public WebSocket langsung di browser (`wss://stream.binance.com:9443/stream`) + *auto-reconnect*.
  - **Saham Indonesia (`BBCA.JK`, dll.) & Kurs USD/IDR (`IDR=X`):** Diambil lewat `/api/stock.js` (Yahoo Finance Chart API) dari sisi server agar bebas CORS.

---

## 3. Struktur Folder Wajib
```text
/
├── CLAUDE.md
├── index.html              # SPA dengan Bottom Navigation Bar (5 tab)
├── manifest.json           # PWA manifest (standalone, theme_color gelap)
├── sw.js                   # Service Worker (cache shell statis, skip /api & Firestore)
├── vercel.json             # Rewrite /__/auth/* untuk Google Login iOS + config /api
├── css/
│   └── style.css           # Dark Glassmorphism + Safe Area iPhone 11 Pro Max
├── js/
│   ├── config.js           # Firebase config placeholder + default financial constants
│   ├── firebase-init.js    # Auth Google + Firestore CRUD + Load-Before-Save Guard
│   ├── state.js            # Central reactive state store + localStorage cache
│   ├── simulator.js        # Mesin hitung ETA 2026–2034, inflasi, depresiasi, switch urutan
│   ├── mindmap.js          # Render node foto blur-to-sharp, SVG connectors, Panzoom
│   ├── market.js           # Binance WS (kripto), polling /api/stock (BBCA & USD/IDR)
│   ├── ai-copilot.js       # Quick-log bahasa natural, analisis pasar, What-If chat
│   └── app.js              # Router tab, form transaksi, portfolio, catatan bebas, SLIK tracker
├── api/
│   ├── gemini.js           # Proxy aman ke Gemini API (baca GEMINI_API_KEY & GEMINI_MODEL)
│   └── stock.js            # Proxy harga BBCA.JK & IDR=X dengan header cache 30s
└── assets/
    └── images/             # Foto target user (motor, kebun, tanah, brio, rumah-grand-astoria)
