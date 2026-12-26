import type {
  AppCategory,
  AppEntry,
  AppInputDraft,
  NovaSpaceState,
  QuietHours,
  SortMode,
  SpaceProfile,
} from '../types/space';

const VALID_CATEGORIES: AppCategory[] = [
  'google',
  'social',
  'productivity',
  'media',
  'custom',
];

const VALID_SPACES: SpaceProfile[] = ['personal', 'work', 'private'];

const VALID_SORT_MODES: SortMode[] = ['pinned', 'mostUsed', 'recent', 'name'];

/**
 * Validates and normalizes user-entered URLs, rejecting unsafe schemes such as
 * javascript:, data:, or vbscript:. Returns null when invalid.
 */
export function normalizeSafeUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Explicitly reject dangerous schemes before prepending https://
  if (/^(javascript|data|vbscript|file):/i.test(trimmed)) {
    return null;
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Builds an Android intent:// deep link so installed native apps open directly
 * on Huawei/Android devices instead of launching inside a raw browser tab.
 */
export function buildAndroidIntentUrl(
  rawUrl: string,
  androidPackage?: string,
): string | null {
  const safe = normalizeSafeUrl(rawUrl);
  if (!safe || !androidPackage || !/^[a-zA-Z0-9._]+$/.test(androidPackage)) {
    return null;
  }
  try {
    const parsed = new URL(safe);
    const scheme = parsed.protocol.replace(':', '');
    const pathAndQuery = `${parsed.host}${parsed.pathname}${parsed.search}${parsed.hash}`;
    return `intent://${pathAndQuery}#Intent;scheme=${scheme};package=${androidPackage};S.browser_fallback_url=${encodeURIComponent(safe)};end`;
  } catch {
    return null;
  }
}

export function isAndroidUserAgent(ua: string = typeof navigator !== 'undefined' ? navigator.userAgent : ''): boolean {
  return /android/i.test(ua);
}

/**
 * Returns the fastest real launch link for an app: native Android intent:// on
 * Huawei/Android phones (auto-falling back to HTTPS if the APK isn't installed),
 * or direct HTTPS URL everywhere else. Zero middleman screens or delays.
 */
export function getAppLaunchHref(
  rawUrl: string,
  androidPackage: string | undefined,
  onAndroid: boolean,
): string {
  const safe = normalizeSafeUrl(rawUrl) ?? '#';
  if (onAndroid && androidPackage) {
    return buildAndroidIntentUrl(safe, androidPackage) ?? safe;
  }
  return safe;
}

/**
 * Generates a lightweight standalone .html home-screen shortcut file with zero
 * trackers or scripts that opens the real native app or web fallback instantly.
 */
export function buildShortcutHtml(name: string, rawUrl: string, androidPackage?: string): string {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const safeUrl = normalizeSafeUrl(rawUrl) ?? 'https://example.com/';
  const target = buildAndroidIntentUrl(safeUrl, androidPackage) ?? safeUrl;
  const safeTitle = esc(name.trim() || 'App');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<meta http-equiv="refresh" content="0;url=${esc(target)}" />
<title>${safeTitle}</title>
</head>
<body style="background:#1F2023;color:#E8EAED;font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;">
<a href="${esc(safeUrl)}" style="color:#1FB863;text-decoration:none;font-size:16px;font-weight:600;">Open ${safeTitle}</a>
</body>
</html>`;
}

export function deriveMonogram(name: string): string {
  const cleaned = name.trim().replace(/[^a-zA-Z0-9\s]/g, '');
  if (!cleaned) return 'AP';
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

export interface ValidationResult {
  ok: boolean;
  errors: Record<string, string>;
  normalizedUrl?: string;
}

export function validateAppInput(draft: AppInputDraft): ValidationResult {
  const errors: Record<string, string> = {};
  const trimmedName = draft.name.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Enter an app name with at least 2 characters.';
  } else if (trimmedName.length > 42) {
    errors.name = 'Keep the app name under 42 characters.';
  }

  const normalizedUrl = normalizeSafeUrl(draft.url);
  if (!normalizedUrl) {
    errors.url = 'Enter a valid web address (e.g. khanacademy.org).';
  }

  if (!VALID_CATEGORIES.includes(draft.category)) {
    errors.category = 'Choose a valid category.';
  }

  if (!VALID_SPACES.includes(draft.space)) {
    errors.space = 'Choose a valid workspace profile.';
  }

  return {
    ok: Object.keys(errors).length === 0,
    errors,
    normalizedUrl: normalizedUrl ?? undefined,
  };
}

export function createClonedApp(
  source: AppEntry,
  label: string,
  targetSpace: SpaceProfile,
  accountNote?: string,
  now: number = Date.now(),
): AppEntry {
  const cleanLabel = label.trim() || `${source.name} (Clone)`;
  return {
    ...source,
    id: `clone-${source.id}-${now.toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name: cleanLabel,
    space: targetSpace,
    monogram: deriveMonogram(cleanLabel),
    note: accountNote?.trim() || undefined,
    pinned: false,
    isClone: true,
    parentAppId: source.id,
    isCustom: true,
    launchCount: 0,
    lastLaunchedAt: undefined,
    createdAt: now,
  };
}

export interface AppFilterOptions {
  category: 'all' | 'pinned' | 'cloned' | AppCategory;
  space: 'all' | 'personal' | 'work';
  query: string;
  sortMode: SortMode;
  includePrivate?: boolean;
}

export function filterAndSortApps(
  apps: AppEntry[],
  options: AppFilterOptions,
): AppEntry[] {
  const q = options.query.trim().toLowerCase();

  const filtered = apps.filter((app) => {
    if (!options.includePrivate && app.space === 'private') {
      return false;
    }

    if (options.space !== 'all' && app.space !== options.space) {
      return false;
    }

    if (options.category === 'pinned' && !app.pinned) return false;
    if (options.category === 'cloned' && !app.isClone) return false;
    if (
      options.category !== 'all' &&
      options.category !== 'pinned' &&
      options.category !== 'cloned' &&
      app.category !== options.category
    ) {
      return false;
    }

    if (q) {
      const hay = `${app.name} ${app.description} ${app.url} ${app.note ?? ''} ${app.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (options.sortMode === 'name') {
      return a.name.localeCompare(b.name);
    }
    if (options.sortMode === 'mostUsed') {
      if (b.launchCount !== a.launchCount) return b.launchCount - a.launchCount;
      return a.name.localeCompare(b.name);
    }
    if (options.sortMode === 'recent') {
      const at = a.lastLaunchedAt ?? 0;
      const bt = b.lastLaunchedAt ?? 0;
      if (bt !== at) return bt - at;
      return b.createdAt - a.createdAt;
    }
    // default 'pinned': pinned first, then launch count, then alphabetical
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    if (b.launchCount !== a.launchCount) return b.launchCount - a.launchCount;
    return a.name.localeCompare(b.name);
  });

  return sorted;
}

export function calculateChecklistProgress(
  completedIds: string[],
  totalSteps: number,
): { completed: number; total: number; percent: number } {
  const safeTotal = Math.max(0, totalSteps);
  const completed = Math.min(new Set(completedIds).size, safeTotal);
  const percent = safeTotal === 0 ? 0 : Math.round((completed / safeTotal) * 100);
  return { completed, total: safeTotal, percent };
}

function parseTimeToMinutes(hhmm: string): number | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(hhmm.trim());
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

/**
 * Checks whether a given hour/minute falls within quiet hours, including
 * overnight intervals (e.g., 22:00 to 07:00).
 */
export function isWithinQuietHours(
  quiet: QuietHours,
  date: Date = new Date(),
): boolean {
  if (!quiet.enabled) return false;
  const start = parseTimeToMinutes(quiet.start);
  const end = parseTimeToMinutes(quiet.end);
  if (start === null || end === null || start === end) return false;

  const current = date.getHours() * 60 + date.getMinutes();
  if (start < end) {
    return current >= start && current < end;
  }
  // Overnight wrap (e.g. 22:00 -> 07:00)
  return current >= start || current < end;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function computeStorageBytes(value: unknown): number {
  try {
    const serialized = typeof value === 'string' ? value : JSON.stringify(value);
    return new TextEncoder().encode(serialized).length;
  } catch {
    return 0;
  }
}

export function formatRelativeTime(timestamp: number | undefined, now: number = Date.now()): string {
  if (!timestamp) return 'Never opened';
  const diffSec = Math.max(0, Math.floor((now - timestamp) / 1000));
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return `${Math.floor(diffSec / 86400)}d ago`;
}

/**
 * Deterministic salted SHA-256 hex hash using Web Crypto when available.
 * Used strictly for local Private Vault lock gating (never plain text).
 */
export async function hashVaultPin(pin: string): Promise<string> {
  const salted = `novaspace-vault-v1:${pin.trim()}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(salted);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Minimal deterministic fallback for restricted non-secure origins
  let h1 = 0xdeadbeef ^ salted.length;
  let h2 = 0x41c6ce57 ^ salted.length;
  for (let i = 0; i < salted.length; i++) {
    const ch = salted.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

export function isValidPinFormat(pin: string): boolean {
  return /^\d{4}$/.test(pin.trim());
}

/**
 * Validates imported JSON backups before touching persisted state, rejecting
 * malformed structures and unsafe URL schemes.
 */
export function parseBackupPayload(rawJson: string): {
  ok: boolean;
  error?: string;
  state?: NovaSpaceState;
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'That file is not valid JSON.' };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'Backup file structure is invalid.' };
  }

  const candidate = parsed as Partial<NovaSpaceState>;
  if (!Array.isArray(candidate.apps)) {
    return { ok: false, error: 'Backup file is missing the apps list.' };
  }

  const sanitizedApps: AppEntry[] = [];
  for (const item of candidate.apps) {
    if (!item || typeof item !== 'object') continue;
    const raw = item as Partial<AppEntry>;
    if (typeof raw.name !== 'string' || typeof raw.url !== 'string') continue;
    const safeUrl = normalizeSafeUrl(raw.url);
    if (!safeUrl) {
      return {
        ok: false,
        error: `Backup contains an unsafe or invalid URL for "${raw.name}".`,
      };
    }
    const category: AppCategory = VALID_CATEGORIES.includes(raw.category as AppCategory)
      ? (raw.category as AppCategory)
      : 'custom';
    const space: SpaceProfile = VALID_SPACES.includes(raw.space as SpaceProfile)
      ? (raw.space as SpaceProfile)
      : 'personal';

    sanitizedApps.push({
      id: typeof raw.id === 'string' && raw.id.trim() ? raw.id : `imp-${sanitizedApps.length}-${Date.now()}`,
      name: raw.name.trim().slice(0, 42),
      url: safeUrl,
      category,
      space,
      monogram: typeof raw.monogram === 'string' && raw.monogram.trim()
        ? raw.monogram.trim().slice(0, 2).toUpperCase()
        : deriveMonogram(raw.name),
      iconKey: typeof raw.iconKey === 'string' && /^[a-z0-9-]+$/.test(raw.iconKey)
        ? raw.iconKey
        : undefined,
      androidPackage:
        typeof raw.androidPackage === 'string' && /^[a-zA-Z0-9._]+$/.test(raw.androidPackage)
          ? raw.androidPackage
          : undefined,
      accentHex: typeof raw.accentHex === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw.accentHex)
        ? raw.accentHex
        : '#334155',
      description: typeof raw.description === 'string' ? raw.description.slice(0, 180) : '',
      note: typeof raw.note === 'string' ? raw.note.slice(0, 120) : undefined,
      pinned: Boolean(raw.pinned),
      isClone: Boolean(raw.isClone),
      parentAppId: typeof raw.parentAppId === 'string' ? raw.parentAppId : undefined,
      isCustom: Boolean(raw.isCustom),
      launchCount: typeof raw.launchCount === 'number' && Number.isFinite(raw.launchCount) && raw.launchCount >= 0
        ? Math.floor(raw.launchCount)
        : 0,
      lastLaunchedAt: typeof raw.lastLaunchedAt === 'number' ? raw.lastLaunchedAt : undefined,
      createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : Date.now(),
      notificationsEnabled: Boolean(raw.notificationsEnabled),
      gmsHint: typeof raw.gmsHint === 'string' ? raw.gmsHint : undefined,
      embeddable: Boolean(raw.embeddable),
    });
  }

  if (sanitizedApps.length === 0) {
    return { ok: false, error: 'Backup file does not contain any valid apps.' };
  }

  const completedStepIds = Array.isArray(candidate.completedStepIds)
    ? candidate.completedStepIds.filter((s): s is string => typeof s === 'string')
    : [];

  const quietHours: QuietHours =
    candidate.quietHours &&
    typeof candidate.quietHours.start === 'string' &&
    typeof candidate.quietHours.end === 'string'
      ? {
          enabled: Boolean(candidate.quietHours.enabled),
          start: candidate.quietHours.start,
          end: candidate.quietHours.end,
        }
      : { enabled: false, start: '23:00', end: '07:00' };

  const sortMode: SortMode = VALID_SORT_MODES.includes(candidate.sortMode as SortMode)
    ? (candidate.sortMode as SortMode)
    : 'pinned';

  const defaultSpace =
    candidate.defaultSpace === 'personal' || candidate.defaultSpace === 'work'
      ? candidate.defaultSpace
      : 'all';

  return {
    ok: true,
    state: {
      version: 1,
      apps: sanitizedApps,
      completedStepIds: Array.from(new Set(completedStepIds)),
      notifications: Array.isArray(candidate.notifications) ? candidate.notifications.slice(0, 60) : [],
      quietHours,
      vault:
        candidate.vault && (typeof candidate.vault.pinHash === 'string' || candidate.vault.pinHash === null)
          ? {
              pinHash: candidate.vault.pinHash,
              autoLockMinutes:
                typeof candidate.vault.autoLockMinutes === 'number' ? candidate.vault.autoLockMinutes : 5,
            }
          : { pinHash: null, autoLockMinutes: 5 },
      defaultSpace,
      sortMode,
    },
  };
}
