import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAndroidIntentUrl,
  buildShortcutHtml,
  calculateChecklistProgress,
  createClonedApp,
  filterAndSortApps,
  formatBytes,
  getAppLaunchHref,
  hashVaultPin,
  isAndroidUserAgent,
  isValidPinFormat,
  isWithinQuietHours,
  normalizeSafeUrl,
  parseBackupPayload,
  validateAppInput,
} from './spaceLogic';
import type { AppEntry } from '../types/space';

const sampleApps: AppEntry[] = [
  {
    id: '1',
    name: 'Google Maps',
    url: 'https://maps.google.com',
    category: 'google',
    space: 'personal',
    monogram: 'MP',
    accentHex: '#15803D',
    description: 'Directions and live traffic',
    pinned: true,
    isClone: false,
    isCustom: false,
    launchCount: 10,
    lastLaunchedAt: 5000,
    createdAt: 1000,
    notificationsEnabled: false,
  },
  {
    id: '2',
    name: 'Google Drive',
    url: 'https://drive.google.com',
    category: 'google',
    space: 'work',
    monogram: 'DR',
    accentHex: '#1D4ED8',
    description: 'Cloud files',
    pinned: false,
    isClone: false,
    isCustom: false,
    launchCount: 25,
    lastLaunchedAt: 9000,
    createdAt: 2000,
    notificationsEnabled: true,
  },
  {
    id: '3',
    name: 'Private Notes',
    url: 'https://keep.google.com',
    category: 'productivity',
    space: 'private',
    monogram: 'PN',
    accentHex: '#111318',
    description: 'Locked vault notes',
    pinned: false,
    isClone: false,
    isCustom: true,
    launchCount: 2,
    createdAt: 3000,
    notificationsEnabled: false,
  },
];

test('normalizeSafeUrl normalizes domains and blocks unsafe schemes', () => {
  assert.equal(normalizeSafeUrl('khanacademy.org'), 'https://khanacademy.org/');
  assert.equal(normalizeSafeUrl('https://m.youtube.com'), 'https://m.youtube.com/');
  assert.equal(normalizeSafeUrl('javascript:alert(1)'), null);
  assert.equal(normalizeSafeUrl('data:text/html,hi'), null);
  assert.equal(normalizeSafeUrl('not a domain'), null);
  assert.equal(normalizeSafeUrl('   '), null);
});

test('validateAppInput reports explicit errors for empty or invalid drafts', () => {
  const bad = validateAppInput({
    name: 'A',
    url: 'javascript:void(0)',
    category: 'custom',
    space: 'personal',
    accentHex: '#C82A2A',
    description: '',
  });
  assert.equal(bad.ok, false);
  assert.ok(bad.errors.name);
  assert.ok(bad.errors.url);

  const good = validateAppInput({
    name: 'Khan Academy',
    url: 'khanacademy.org',
    category: 'custom',
    space: 'personal',
    accentHex: '#0F766E',
    description: 'Free courses',
  });
  assert.equal(good.ok, true);
  assert.equal(good.normalizedUrl, 'https://khanacademy.org/');
});

test('filterAndSortApps hides private apps by default and sorts accurately', () => {
  const visible = filterAndSortApps(sampleApps, {
    category: 'all',
    space: 'all',
    query: '',
    sortMode: 'pinned',
  });
  assert.equal(visible.length, 2);
  assert.equal(visible[0].name, 'Google Maps');

  const mostUsed = filterAndSortApps(sampleApps, {
    category: 'all',
    space: 'all',
    query: '',
    sortMode: 'mostUsed',
  });
  assert.equal(mostUsed[0].name, 'Google Drive');

  const searched = filterAndSortApps(sampleApps, {
    category: 'all',
    space: 'all',
    query: 'maps',
    sortMode: 'name',
  });
  assert.deepEqual(searched.map((a) => a.id), ['1']);
});

test('createClonedApp creates an isolated dual-space clone', () => {
  const clone = createClonedApp(sampleApps[0], 'Maps Work', 'work', 'Office account', 12345);
  assert.notEqual(clone.id, sampleApps[0].id);
  assert.equal(clone.isClone, true);
  assert.equal(clone.parentAppId, sampleApps[0].id);
  assert.equal(clone.space, 'work');
  assert.equal(clone.launchCount, 0);
  assert.equal(clone.note, 'Office account');
});

test('calculateChecklistProgress computes bounded percentages accurately', () => {
  assert.deepEqual(calculateChecklistProgress(['a', 'a', 'b'], 8), {
    completed: 2,
    total: 8,
    percent: 25,
  });
  assert.deepEqual(calculateChecklistProgress(['a', 'b'], 0), {
    completed: 0,
    total: 0,
    percent: 0,
  });
});

test('isWithinQuietHours handles overnight and daytime ranges', () => {
  const overnight = { enabled: true, start: '22:00', end: '07:00' };
  assert.equal(isWithinQuietHours(overnight, new Date(2026, 0, 1, 23, 30)), true);
  assert.equal(isWithinQuietHours(overnight, new Date(2026, 0, 1, 6, 15)), true);
  assert.equal(isWithinQuietHours(overnight, new Date(2026, 0, 1, 14, 0)), false);

  const disabled = { enabled: false, start: '00:00', end: '23:59' };
  assert.equal(isWithinQuietHours(disabled, new Date(2026, 0, 1, 12, 0)), false);
});

test('parseBackupPayload validates structure and rejects unsafe URLs', () => {
  const validPayload = JSON.stringify({
    version: 1,
    apps: sampleApps,
    completedStepIds: ['step-region'],
    notifications: [],
    quietHours: { enabled: true, start: '23:00', end: '07:00' },
    vault: { pinHash: null, autoLockMinutes: 5 },
    defaultSpace: 'all',
    sortMode: 'pinned',
  });
  const okRes = parseBackupPayload(validPayload);
  assert.equal(okRes.ok, true);
  assert.equal(okRes.state?.apps.length, 3);

  const unsafePayload = JSON.stringify({
    apps: [{ name: 'Evil', url: 'javascript:alert(1)' }],
  });
  const badRes = parseBackupPayload(unsafePayload);
  assert.equal(badRes.ok, false);
  assert.ok(badRes.error);
});

test('PIN validation and hashing stay deterministic and formatted', async () => {
  assert.equal(isValidPinFormat('2468'), true);
  assert.equal(isValidPinFormat('12a4'), false);
  assert.equal(isValidPinFormat('123'), false);

  const h1 = await hashVaultPin('2468');
  const h2 = await hashVaultPin('2468');
  const h3 = await hashVaultPin('1357');
  assert.equal(h1, h2);
  assert.notEqual(h1, h3);
  assert.notEqual(h1, '2468');
});

test('formatBytes scales cleanly across B, KB, MB', () => {
  assert.equal(formatBytes(512), '512 B');
  assert.equal(formatBytes(2048), '2.0 KB');
  assert.equal(formatBytes(2 * 1024 * 1024), '2.00 MB');
});

test('buildAndroidIntentUrl builds valid Huawei intent deep links and rejects bad packages', () => {
  const url = buildAndroidIntentUrl('https://m.youtube.com/', 'com.google.android.youtube');
  assert.ok(url?.startsWith('intent://m.youtube.com/#Intent;scheme=https;package=com.google.android.youtube;'));
  assert.equal(buildAndroidIntentUrl('javascript:alert(1)', 'com.google.android.youtube'), null);
  assert.equal(buildAndroidIntentUrl('https://m.youtube.com/', 'bad package!'), null);
});

test('isAndroidUserAgent and getAppLaunchHref pick native intent on Android and HTTPS elsewhere', () => {
  assert.equal(isAndroidUserAgent('Mozilla/5.0 (Linux; Android 12; MGA-LX9)'), true);
  assert.equal(isAndroidUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X)'), false);

  const androidHref = getAppLaunchHref('https://m.youtube.com/', 'com.google.android.youtube', true);
  assert.ok(androidHref.startsWith('intent://'));

  const desktopHref = getAppLaunchHref('https://m.youtube.com/', 'com.google.android.youtube', false);
  assert.equal(desktopHref, 'https://m.youtube.com/');
});

test('buildShortcutHtml escapes titles and avoids unsafe schemes', () => {
  const html = buildShortcutHtml('<YouTube>', 'https://m.youtube.com/', 'com.google.android.youtube');
  assert.ok(html.includes('&lt;YouTube&gt;'));
  assert.ok(html.includes('intent://m.youtube.com/'));

  const safeFallback = buildShortcutHtml('Bad', 'javascript:alert(1)');
  assert.ok(!safeFallback.includes('javascript:'));
});
