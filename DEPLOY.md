# ManaOoru Live Multi-Device Hosting Guide (100% Free & Open Source)

`server/index.mjs` serves **both** the built app (`dist/`) and the **real-time SSE backend (`/api/events`)** from one single zero-dependency Node.js process.

## 1. Local / Same Wi-Fi Village Testing (Laptop + Multiple Mobiles)

Run both backend and frontend together with one command:

```bash
npm run dev:all
```

Or run the production server directly (fastest & closest to real deployment):

```bash
npm run build
npm start
```

Then open **`http://<YOUR-LAPTOP-IP>:8787/`** (or `:5173/` with `dev:all`) on any mobile connected to the same Wi-Fi/hotspot!
- Publish a Pension/Ration alert on one phone → **every other connected phone gets it instantly** with chime + toast + unread badge + browser notification!
- Place a food/grocery order on one phone → Volunteer phone sees it immediately and can update order status live!

## 2. Permanent Free Public HTTPS Link (Render.com)

1. Push this folder to a **GitHub** repository (free).
2. Go to [render.com](https://render.com) → **New** → **Blueprint** (or **Web Service** using the included `Dockerfile` / `render.yaml`).
3. Render automatically builds `dist/` and starts `node server/index.mjs` on a free HTTPS URL like `https://mana-ooru.onrender.com`.
4. Share that link on WhatsApp! Anyone can open it on mobile and tap **Add to Home Screen** (installable PWA).

*(Alternative free hosts: Railway, Fly.io, Koyeb, or a ₹3,000 Raspberry Pi at the Gram Panchayat office.)*

## 3. Optional: Cloud Postgres Backend (Supabase)
For multi-village scale with permanent cloud database backups and authentication, you can later replace `server/data/village-state.json` persistence with Supabase Postgres + Realtime while keeping the exact same React UI.
