# NovaSpace — Android APK Handoff Guide

This repository is the production-ready **React 19 + Vite 8 + Tailwind v4 + TypeScript** frontend for **NovaSpace**, built specifically for **Huawei Nova Y70 (EMUI 12)** with zero ads.

A separate Android build agent can wrap this web app into a real installable APK (Capacitor recommended, or native Kotlin `WebView` shell) without changing the UI.

## 1. Build the Web Bundle

```bash
npm install
npm run lint     # tsc --noEmit
npm run build    # outputs to ./dist
```

Recommended Capacitor setup:
- `appId`: `app.novaspace.launcher`
- `appName`: `NovaSpace`
- `webDir`: `dist`
- Target SDK: 34+, Min SDK: 26+ (Android 8+, covers EMUI 12 on Nova Y70)

## 2. Native Bridge Contract (`window.NovaNative`)

The frontend already checks `window.NovaNative` via `src/utils/nativeBridge.ts`. Implement and inject this interface from Kotlin/Java so the UI unlocks real phone integration automatically:

```ts
interface NativeDeviceApp {
  name: string;           // App label from PackageManager
  packageName: string;    // e.g. "com.whatsapp"
  iconDataUrl?: string;   // Optional "data:image/png;base64,..."
  category?: 'google' | 'social' | 'productivity' | 'media' | 'custom';
}

interface NovaNativeBridge {
  isNative: true;
  getInstalledApps(): Promise<NativeDeviceApp[]> | NativeDeviceApp[];
  launchPackage(packageName: string): Promise<boolean> | boolean;
  clonePackage(
    packageName: string,
    label: string,
  ): Promise<{ ok: boolean; error?: string }> | { ok: boolean; error?: string };
  openBatterySettings(): void;
  openAutoLaunchSettings(): void;
  openAppTwinSettings(): void;
}
```

When `window.NovaNative` is **not** present (browser/PWA mode), the app gracefully falls back to Android `intent://` deep links, HTTPS web links, and manual clone shortcuts.

## 3. Recommended Android Permissions & Intents (Huawei EMUI 12)

Add to `AndroidManifest.xml`:
- `INTERNET`
- `QUERY_ALL_PACKAGES` (required to list installed phone apps in `Clone app -> From phone`)
- `REQUEST_IGNORE_BATTERY_OPTIMIZATIONS` (optional shortcut for EMUI push stability)
- `POST_NOTIFICATIONS` (Android 13+)

Useful Huawei EMUI 12 system intents for the bridge methods:
- **`openAutoLaunchSettings()`**:
  - Primary: `ComponentName("com.huawei.systemmanager", "com.huawei.systemmanager.startupmgr.ui.StartupNormalAppListActivity")`
  - Fallback: `Settings.ACTION_APPLICATION_DETAILS_SETTINGS`
- **`openBatterySettings()`**:
  - `Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS`
- **`openAppTwinSettings()`**:
  - Primary: `ComponentName("com.huawei.systemmanager", "com.huawei.systemmanager.appclone.ui.AppCloneMainActivity")` (device-dependent)
  - Fallback: `Settings.ACTION_APPLICATION_SETTINGS`

## 4. Real Phone-App Cloning Options

To clone actual installed APKs with separate logins inside the APK:
1. **Recommended (zero battery overhead, safest):** Delegate to EMUI **App Twin** / Android **Work Profile** (`DevicePolicyManager`) via `openAppTwinSettings()` or `LauncherApps`.
2. **Advanced (any app, not just App Twin list):** Integrate an open-source multi-space / virtualization engine inside the Android module and wire `clonePackage(packageName, label)` to create an isolated user container. Keep the app ad-free and verify signing compatibility for banking/DRM apps.

## 5. Required Companion Stack (Prompted in App)

The app includes a built-in first-run setup prompt (`src/components/CoreSetupModal.tsx`) that guides users to download these official open-source components directly (never bundle pirated APKs):
- **microG Services & Companion (-hw)**: https://github.com/microg/GmsCore/releases
- **Aurora Store**: https://auroraoss.com/
- **NewPipe** (optional ad-free YouTube): https://newpipe.net/
- **F-Droid**: https://f-droid.org/

## 6. Checks Before Shipping the APK

- Run `npm run lint && npm run build`
- Run unit tests: `npx tsx --test src/utils/spaceLogic.test.ts src/utils/nativeBridge.test.ts`
- Ensure `WebView` allows external `https://` links and `intent://` URLs via `shouldOverrideUrlLoading` (launching native apps cleanly without blank tabs).
- Keep hardware acceleration enabled and disable unnecessary background services to preserve Nova Y70 battery life.
