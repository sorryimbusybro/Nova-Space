<div align="center">

<img src="./public/icon.svg" alt="NovaSpace logo" width="68" height="68" />

# NovaSpace

**A fast, zero-ad app launcher made for Huawei phones.**

Built for the **Huawei Nova Y70 (EMUI 12)** — open your apps fast, skip the GBox/GSpace ads, fix late notifications, and pack it straight into an Android APK.

![Zero Ads](https://img.shields.io/badge/ads-zero-1FB863?style=flat-square)
![Device](https://img.shields.io/badge/device-Huawei%20Nova%20Y70-282A2E?style=flat-square)
![Stack](https://img.shields.io/badge/stack-React%2019%20%2B%20Vite%208%20%2B%20TS-282A2E?style=flat-square)

</div>

---

## Why I built this

Most Huawei launchers like GBox and GSpace run slow, drain battery, throw ads at you, and drop notifications from apps like Instagram, TikTok, and WhatsApp.

NovaSpace keeps it simple: clean icons, instant launches via Android `intent://` links, a built-in setup prompt for **microG** and **Aurora Store**, dual-space cloning, and zero bloat.

---

## What's inside

| Tab | What it does |
| --- | --- |
| **Apps** | Dark matte launcher grid with instant native app launch (`intent://` on Android, web fallback everywhere else), category filters, and search (`/` or `Ctrl+K`). |
| **Store** | Searchable catalog (TikTok, Instagram, Snapchat, Facebook, Netflix, CapCut, Chrome, YouTube, NewPipe, Aurora Store, F-Droid, WhatsApp). One tap adds an app to your home screen, with direct links to official APKs. |
| **Alerts** | Exact EMUI 12 notification fixes for Instagram, TikTok, WhatsApp, YouTube, Snapchat, and Discord — plus local browser reminders and quiet hours. |
| **Vault** | Hide apps behind a local 4-digit PIN (stored as a salted SHA-256 hash on your device). |
| **Settings** | Install to home screen (PWA), switch dark/light mode, export/import JSON backups, and reopen the microG/Aurora setup guide anytime. |

Also included:
- **First-run setup prompt** reminding you to install **microG (-hw)**, **Aurora Store**, and fix EMUI 12 background killing.
- **App cloning** with two tabs: **Installed here** (duplicate any tile into Personal, Work, or Vault) and **From phone** (clone real device apps inside an APK wrapper via `window.NovaNative`, or pick/type any Android package name in the browser).
- **Crash recovery** via a top-level React ErrorBoundary so one glitch never wipes your screen.

---

## Quick start

```bash
npm install
npm run dev
```

Run tests, type-check, and build:

```bash
npm test         # runs unit tests in src/utils/*.test.ts
npm run lint     # tsc --noEmit
npm run build    # outputs production bundle to dist/
```

---

## Huawei Nova Y70 setup (do once)

For real Google Play apps and reliable system notifications without GBox ads:

1. **microG Services & Companion (-hw)** — open-source Google Play Services replacement
   [github.com/microg/GmsCore/releases](https://github.com/microg/GmsCore/releases)
2. **Aurora Store** — ad-free Play Store client for downloading and updating official APKs
   [auroraoss.com](https://auroraoss.com/)
3. **Optional — NewPipe** — fast ad-free YouTube player, no Google login needed
   [newpipe.net](https://newpipe.net/)
4. **EMUI 12 notification fix** — apply to microG, Instagram, TikTok, and WhatsApp:
   - `Settings > Apps > Apps > ⋮ > Special access > Battery optimization` → **Don't allow**
   - `Settings > Battery > App launch` → turn **Manage automatically OFF**, keep all 3 toggles **ON**
   - Open **Recent Apps**, swipe down on microG so the **padlock** icon locks it in memory

---

## Turning this into an Android APK

This web app is already wired for a native Android / Capacitor wrapper via `window.NovaNative` (`src/utils/nativeBridge.ts`).

When running inside an APK that injects the bridge, NovaSpace automatically reads real installed phone apps, launches them natively, clones packages, and opens Huawei's battery/App Twin menus directly.

See **[`ANDROID_APK_GUIDE.md`](./ANDROID_APK_GUIDE.md)** for the full handoff spec, permissions, and EMUI intents.

---

## Project structure

```text
novaspace/
├── ANDROID_APK_GUIDE.md         # Handoff guide for building the Android APK
├── README.md                    # You are here
├── index.html                   # App title, meta tags, fonts, initial dark theme
├── package.json                 # Scripts & dependencies
├── tsconfig.json                # TypeScript config
├── vite.config.ts               # Vite + Tailwind v4 + PWA service worker
├── public/                      # App icons (SVG + PNG) for PWA & home screen
└── src/
    ├── main.tsx                 # Entry point, PWA SW registration, ErrorBoundary
    ├── App.tsx                  # App state, localStorage persistence, modals & tabs
    ├── index.css                # Tailwind v4 styles & theme tokens
    ├── assets/images/           # Local banner image
    ├── components/
    │   ├── AppShell.tsx         # Top header & mobile bottom nav bar
    │   ├── AppsLauncherView.tsx # Main icon grid, search, filters & setup bar
    │   ├── AppDetailSheet.tsx   # App drawer (native launch, shortcut file, pin, vault)
    │   ├── AppFormModal.tsx     # Add or edit custom app shortcuts
    │   ├── BrandAppIcon.tsx     # Crisp full-color SVG app icons
    │   ├── CloneAppModal.tsx    # 2-tap cloner (Installed here & From phone)
    │   ├── CoreSetupModal.tsx   # First-run microG, Aurora & EMUI 12 setup prompt
    │   ├── ErrorBoundary.tsx    # Clean crash recovery screen
    │   ├── GmsHubView.tsx       # Store catalog, comparison table & EMUI checklist
    │   ├── NotificationsView.tsx# Per-app alert fixes, reminders & quiet hours
    │   ├── OfflineBackupView.tsx# Settings, theme switch, PWA install & JSON backup
    │   └── PrivateVaultView.tsx # PIN-locked space for hidden apps
    ├── data/
    │   └── seedData.ts          # Default apps, store catalog, guides & checklist
    ├── hooks/
    │   ├── useOnlineStatus.ts   # Detects online/offline state
    │   ├── usePWAInstall.ts     # Handles home-screen install prompt
    │   └── useTheme.ts          # Dark/light theme preference
    ├── types/
    │   └── space.ts             # Shared TypeScript interfaces
    └── utils/
        ├── nativeBridge.ts      # window.NovaNative APK bridge & package helpers
        ├── nativeBridge.test.ts # Unit tests for native bridge helpers
        ├── spaceLogic.ts        # Intent links, URL checks, filtering, PIN hashing
        └── spaceLogic.test.ts   # Unit tests for launcher & security logic
```

---

## Privacy & honesty note

- **Zero ads, zero trackers, zero accounts required.** Everything stays in your browser's local storage (exportable as JSON anytime).
- **What a web app can vs. cannot do:** Running in a browser alone cannot install APKs or replace Android's system push layer. Installing microG + Aurora Store (or wrapping this repo with `ANDROID_APK_GUIDE.md`) handles the native Android side.
