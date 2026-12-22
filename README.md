# ManaOoru (మన ఊరు • हमारा गाँव)

An **open-source (MIT), non-commercial, offline-ready Progressive Web App (PWA)** designed to bring city-level digital convenience to villages — free for everyone, anytime, with **zero commission**.

## Core Features

### 1. Elder Welfare & Village Updates (పెన్షన్, రేషన్ & ఊరి వార్తలు)
- **Instant Pension & Ration Notifications**: Real-time in-app bell alerts, notification chime, and optional Browser Push Notifications (`Notification` API) when pension or ration arrives.
- **Voice Read-Aloud (వినండి / Listen)**: Built-in Web Speech API reads alerts and village updates aloud in **Telugu**, **English**, or **Hindi** for senior citizens.
- **Elder Mode (పెద్దల మోడ్)**: One-tap toggle in the header increases font size, contrast, and tap targets across the entire app.
- **Queue Token Reservation**: Elders can reserve a free digital token to avoid standing in long pension/ration queues.
- **Village Updates & Emergency Helpline**: Water/power schedules, Gram Sabha notices, free health camps, weather/crop advisories, and one-tap emergency dialing (`108`, `112`, PHC Doctor, Village Volunteer).

### 2. Local Food & Groceries Delivery (Blinkit & Zomato Style)
- **Zero-Commission Marketplace**: Local Kirana stores, home-cooked village kitchens/tiffins, fresh farm produce, and Jan Aushadhi essentials.
- **Fast Search & Filtering**: Filter by category (`Groceries`, `Home Food`, `Fresh Farm`, `Essentials`) or local shop.
- **Instant Cart & Checkout**: Floating basket bar, Cash on Delivery / UPI (demo) / Free Volunteer Support for Elders.
- **Live 4-Stage Order Tracking**: `Placed` → `Packing / Cooking` → `On the Way` → `Delivered`, with assigned village volunteer contact.

### 3. Multi-Language Support
- First-visit welcoming language picker with audio preview.
- Instant header switcher for **తెలుగు (Telugu)**, **English**, and **हिन्दी (Hindi)** across the entire interface and sample village catalog.

### 4. Community Volunteer Panel
- Publish live Pension / Ration alerts (triggers sound + in-app badge + browser notification).
- Post Village Announcements.
- Add new Grocery / Food items directly to the market.
- Update active order statuses.
- **Open-Source Transparency**: Export full community data as JSON or reset demo data anytime.

## Tech Stack (100% Open Source)
- **React 19** + **TypeScript** + **Vite 6**
- **Tailwind CSS v4**
- **Lucide React** icons
- **PWA** (`public/manifest.json` + `public/sw.js`) for installable, offline-capable mobile & desktop use
- **Web APIs**: `Notification`, `SpeechSynthesis` (TTS), `AudioContext` chime, `BroadcastChannel` real-time cross-tab sync, `localStorage`
- **Optional Zero-Dependency Village Server**: `server/index.mjs` using Node.js built-in `http` & `fs`

## Run Locally

```bash
npm install
npm run dev
```

Open the URL printed by Vite (default `http://localhost:5173`).

### Production Build & Preview

```bash
npm run build
npm run preview
```

### Optional Self-Hosted Village Server (Shared Multi-Device Data)
Any Gram Panchayat or community group can run the free, zero-dependency local server on a low-cost computer or Raspberry Pi:

```bash
npm run server
```

The frontend automatically detects `http://localhost:8787/api/health` and syncs village alerts, updates, items, and orders seamlessly — with automatic offline fallback to local browser storage.

## License
Released under the [MIT License](./LICENSE). Free for non-commercial community use, modification, and sharing forever.
