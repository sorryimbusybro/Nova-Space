import type { AppCategory, AppEntry, SpaceProfile } from '../types/space';

export interface NativeDeviceApp {
  name: string;
  packageName: string;
  iconDataUrl?: string;
  category?: AppCategory;
}

export interface NovaNativeBridge {
  isNative?: boolean;
  getInstalledApps?: () => Promise<NativeDeviceApp[]> | NativeDeviceApp[];
  launchPackage?: (packageName: string) => Promise<boolean> | boolean;
  clonePackage?: (packageName: string, label: string) => Promise<{ ok: boolean; error?: string }> | { ok: boolean; error?: string };
  openBatterySettings?: () => void;
  openAutoLaunchSettings?: () => void;
  openAppTwinSettings?: () => void;
}

declare global {
  interface Window {
    NovaNative?: NovaNativeBridge;
  }
}

/** Step IDs from seedData.ts that make up the required Huawei Nova Y70 setup. */
export const CORE_SETUP_STEP_IDS = [
  'step-microg-install',
  'step-aurora',
  'step-app-launch',
] as const;

export const SETUP_PROMPT_DISMISSED_KEY = 'novaspace_setup_prompt_v1';

export interface PhoneClonePreset {
  name: string;
  packageName: string;
  url: string;
  iconKey: string;
  accentHex: string;
  category: AppCategory;
}

export const PHONE_CLONE_PRESETS: PhoneClonePreset[] = [
  { name: 'WhatsApp', packageName: 'com.whatsapp', url: 'https://web.whatsapp.com', iconKey: 'whatsapp', accentHex: '#25D366', category: 'social' },
  { name: 'Instagram', packageName: 'com.instagram.android', url: 'https://www.instagram.com', iconKey: 'instagram', accentHex: '#DD2A7B', category: 'social' },
  { name: 'TikTok', packageName: 'com.zhiliaoapp.musically', url: 'https://www.tiktok.com', iconKey: 'tiktok', accentHex: '#0F0F12', category: 'media' },
  { name: 'Snapchat', packageName: 'com.snapchat.android', url: 'https://web.snapchat.com', iconKey: 'snapchat', accentHex: '#FFFC00', category: 'social' },
  { name: 'Facebook', packageName: 'com.facebook.katana', url: 'https://m.facebook.com', iconKey: 'facebook', accentHex: '#1877F2', category: 'social' },
  { name: 'Telegram', packageName: 'org.telegram.messenger', url: 'https://web.telegram.org', iconKey: 'telegram', accentHex: '#26A5E4', category: 'social' },
  { name: 'Discord', packageName: 'com.discord', url: 'https://discord.com/app', iconKey: 'discord', accentHex: '#5865F2', category: 'social' },
  { name: 'YouTube', packageName: 'com.google.android.youtube', url: 'https://m.youtube.com', iconKey: 'youtube', accentHex: '#FF0000', category: 'google' },
  { name: 'Gmail', packageName: 'com.google.android.gm', url: 'https://mail.google.com', iconKey: 'gmail', accentHex: '#EA4335', category: 'google' },
  { name: 'Spotify', packageName: 'com.spotify.music', url: 'https://open.spotify.com', iconKey: 'spotify', accentHex: '#1DB954', category: 'media' },
];

export function getNativeBridge(): NovaNativeBridge | null {
  if (typeof window === 'undefined' || !window.NovaNative) {
    return null;
  }
  return window.NovaNative;
}

export function isRunningInNativeApk(): boolean {
  const bridge = getNativeBridge();
  return Boolean(bridge && (bridge.isNative || bridge.clonePackage || bridge.getInstalledApps));
}

export function isValidAndroidPackage(pkg: string): boolean {
  const trimmed = pkg.trim();
  return /^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z][a-zA-Z0-9_]*)+$/.test(trimmed);
}

export function getCoreSetupStatus(completedStepIds: string[]): {
  done: number;
  total: number;
  complete: boolean;
  missingIds: string[];
} {
  const set = new Set(completedStepIds);
  const missingIds = CORE_SETUP_STEP_IDS.filter((id) => !set.has(id));
  const total = CORE_SETUP_STEP_IDS.length;
  return {
    done: total - missingIds.length,
    total,
    complete: missingIds.length === 0,
    missingIds,
  };
}

export function normalizeNativeApps(raw: unknown): NativeDeviceApp[] {
  if (!Array.isArray(raw)) return [];
  const out: NativeDeviceApp[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const candidate = item as Partial<NativeDeviceApp>;
    if (
      typeof candidate.name !== 'string' ||
      !candidate.name.trim() ||
      typeof candidate.packageName !== 'string' ||
      !isValidAndroidPackage(candidate.packageName)
    ) {
      continue;
    }
    out.push({
      name: candidate.name.trim().slice(0, 42),
      packageName: candidate.packageName.trim(),
      iconDataUrl:
        typeof candidate.iconDataUrl === 'string' && candidate.iconDataUrl.startsWith('data:image/')
          ? candidate.iconDataUrl
          : undefined,
      category: candidate.category,
    });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}

export function buildDeviceCloneEntry(params: {
  name: string;
  packageName: string;
  label: string;
  space: SpaceProfile;
  note?: string;
  url?: string;
  iconKey?: string;
  accentHex?: string;
  category?: AppCategory;
  now?: number;
}): AppEntry {
  const now = params.now ?? Date.now();
  const cleanLabel = params.label.trim() || `${params.name.trim()} 2`;
  const cleanPkg = params.packageName.trim();
  const fallbackUrl =
    params.url && /^https?:\/\//i.test(params.url)
      ? params.url
      : `https://play.google.com/store/apps/details?id=${encodeURIComponent(cleanPkg)}`;
  const words = cleanLabel.replace(/[^a-zA-Z0-9\s]/g, '').trim().split(/\s+/).filter(Boolean);
  const monogram =
    words.length >= 2
      ? (words[0][0] + words[1][0]).toUpperCase()
      : (cleanLabel.replace(/[^a-zA-Z0-9]/g, '').slice(0, 2).toUpperCase() || 'AP');

  return {
    id: `phone-clone-${cleanPkg.replace(/[^a-z0-9]/gi, '-')}-${now.toString(36)}`,
    name: cleanLabel.slice(0, 42),
    url: fallbackUrl,
    category: params.category ?? 'custom',
    space: params.space,
    monogram,
    iconKey: params.iconKey,
    androidPackage: cleanPkg,
    accentHex: params.accentHex ?? '#1FB863',
    description: `Cloned phone app (${cleanPkg}).`,
    note: params.note?.trim() || undefined,
    pinned: false,
    isClone: true,
    isCustom: true,
    launchCount: 0,
    createdAt: now,
    notificationsEnabled: true,
    gmsHint: 'For a separate native login on EMUI 12, also check Settings > Apps > App Twin.',
  };
}
