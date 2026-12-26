<div align="center">

<img src="./public/icon.svg" alt="NovaSpace logo" width="64" height="64" />

# NovaSpace

Fast app launcher for Huawei phones and other Android devices without Google Play Services.

</div>

## About

If you use a Huawei phone (like Nova Y70, Nova series, P series, Mate series, or a tablet) or another Android device without Google services, apps like GBox and GSpace can feel slow, show ads, drain battery, and miss notifications from Instagram, TikTok, or WhatsApp.

NovaSpace gives you a clean home screen with proper icons, quick launches through Android `intent://` links, a simple store catalog, app cloning, a PIN vault, and clear guides to fix late notifications. No ads and no tracking.

## What you can do

**Apps** opens your main grid with real icons, category chips, quick search (`/` or `Ctrl+K`), and fast launches that open native apps directly on Android or fall back to the web in a browser.

**Store** lists popular apps including TikTok, Instagram, Snapchat, Facebook, Netflix, CapCut, Chrome, YouTube, NewPipe, Aurora Store, F-Droid, and WhatsApp. One tap puts an app on your home screen, with direct links to official APKs.

**Alerts** walks through notification fixes for Instagram, TikTok, WhatsApp, YouTube, Snapchat, and Discord on EMUI and similar Android skins, plus local reminders and quiet hours.

**Vault** hides selected apps behind a 4 digit PIN saved locally as a salted SHA256 hash.

**Settings** lets you switch between dark and light mode, add NovaSpace to your home screen, export or import JSON backups, and reopen the setup prompt whenever you want.

**App Cloning** works in two ways. You can duplicate tiles into Personal, Work, or Vault inside NovaSpace, or switch to the From phone tab to clone real installed device apps when running inside the Android APK wrapper (or enter any Android package name in a browser).

## Setup on Huawei and other Android phones

To get real Google apps and reliable notifications without ad filled containers:

1. Install **microG Services and Companion** (use the Huawei build on Huawei phones) from [github.com/microg/GmsCore/releases](https://github.com/microg/GmsCore/releases).
2. Install **Aurora Store** to download and update official APKs without ads from [auroraoss.com](https://auroraoss.com/).
3. Optional: install **NewPipe** if you want a fast YouTube player with no ads or login from [newpipe.net](https://newpipe.net/).
4. Fix background killing so messages arrive on time. On EMUI (other brands use similar battery settings), do this for microG, Instagram, TikTok, and WhatsApp:

   Go to `Settings > Apps > Apps > ⋮ > Special access > Battery optimization` and choose **Don't allow**.

   Go to `Settings > Battery > App launch`, turn **Manage automatically** off, and leave all three manual toggles on.

   Open **Recent Apps** and swipe down on microG so the padlock keeps it running.

## Run locally

```bash
npm install
npm run dev
```

Useful scripts:

```bash
npm test       # unit tests
npm run lint   # TypeScript check
npm run build  # production bundle in dist/
```

## Build as an Android APK

The app is already prepared for a native Android wrapper through `window.NovaNative` in `src/utils/nativeBridge.ts`. When wrapped as an APK, it can read apps installed on your phone, launch them natively, trigger cloning, and open battery or App Twin settings directly.

Check [`ANDROID_APK_GUIDE.md`](./ANDROID_APK_GUIDE.md) for the full APK setup guide and required permissions.

## Folder layout

```text
novaspace/
  ANDROID_APK_GUIDE.md     Guide for wrapping the project as an APK
  README.md                Project overview
  index.html               Title, meta tags, fonts, initial theme
  package.json             Scripts and dependencies
  tsconfig.json            TypeScript configuration
  vite.config.ts           Vite, Tailwind, and service worker setup
  public/                  Icons and PWA files
  src/
    main.tsx               Entry point and error boundary
    App.tsx                Main state, local storage, tabs, and modals
    index.css              Global styles and theme tokens
    components/            UI views, icon tiles, sheets, and modals
    data/seedData.ts       Default apps, store catalog, and setup guides
    hooks/                 Theme, online status, and install prompt hooks
    types/space.ts         Shared TypeScript types
    utils/                 Intent links, filtering, PIN hashing, APK bridge, and tests
```

## Good to know

Everything stays in local storage on your device with no ads, no analytics, and no account required. Running purely inside a web browser cannot install APKs or replace Android system push services on its own, so install microG and Aurora Store or wrap the project into an APK using `ANDROID_APK_GUIDE.md` for full native support.
