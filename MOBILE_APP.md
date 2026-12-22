# ManaOoru Mobile App (.APK) Guide — No Browser Link Needed!

Your React/Vite app is already wrapped with **Capacitor (MIT Open Source)** inside the `android/` folder — complete with:
- App Name: **`ManaOoru`** (`org.manaooru.village`)
- Custom **ManaOoru green home + golden sun** adaptive launcher icon
- Android `INTERNET`, `POST_NOTIFICATIONS` & `VIBRATE` permissions
- All web assets bundled offline inside `android/app/src/main/assets/public/`

## Option A: Get Your Real `app-debug.apk` FREE (No Android Studio / No Git Required!)

Since Java / Android SDK are not installed on this laptop, you can let **GitHub Actions** build the APK for free in ~2–3 minutes:

1. Go to [github.com](https://github.com) and create a new free repository (e.g. `mana-ooru`).
2. Upload the project files from `c:\Users\burug\Downloads\village project` (**do NOT upload** `node_modules/`, `dist/`, or `server/data/` — everything else including `.github/workflows/build-apk.yml` and `android/` goes up).
   - *Tip: If you install [GitHub Desktop](https://desktop.github.com), just point it at this folder and click **Publish repository** — it respects `.gitignore` automatically!*
3. Open your repo on GitHub → click the **Actions** tab → click **Build ManaOoru Android APK** → click **Run workflow** (or it starts automatically on push).
4. When it turns green, scroll down to **Artifacts** → download **`ManaOoru-Android-APK`** → unzip to get **`app-debug.apk`**.
5. Send `app-debug.apk` to any Android phone (WhatsApp / Drive / USB) → tap it → **Install**!
6. **ManaOoru** icon appears on the phone home screen just like Blinkit / Zomato / WhatsApp — no browser URL bar, works offline!

## Option B: Build Locally With Android Studio (Optional)

If you install [Android Studio](https://developer.android.com/studio):

```bash
npm run android:sync
npm run android:open
```

Then in Android Studio click **Build → Build Bundle(s) / APK(s) → Build APK(s)**.

## Option C: Connect the APK to Live Village Multi-Device Sync

By default, the APK works completely offline on each phone. To connect ALL phones to live pension/ration alerts & orders:
1. Deploy `server/index.mjs` on a free HTTPS host like Render.com (see [DEPLOY.md](./DEPLOY.md)).
2. In GitHub Actions → **Build ManaOoru Android APK** → **Run workflow**, paste your server URL (e.g. `https://mana-ooru.onrender.com`) into **`api_base_url`**.
3. Rebuild & install the APK — every installed phone now receives live alerts & orders!
