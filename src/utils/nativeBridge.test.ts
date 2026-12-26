import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDeviceCloneEntry,
  CORE_SETUP_STEP_IDS,
  getCoreSetupStatus,
  isValidAndroidPackage,
  normalizeNativeApps,
} from './nativeBridge.ts';

test('isValidAndroidPackage validates real package names and rejects unsafe strings', () => {
  assert.equal(isValidAndroidPackage('com.whatsapp'), true);
  assert.equal(isValidAndroidPackage('com.zhiliaoapp.musically'), true);
  assert.equal(isValidAndroidPackage('org.schabi.newpipe'), true);
  assert.equal(isValidAndroidPackage('whatsapp'), false);
  assert.equal(isValidAndroidPackage('com.bad package'), false);
  assert.equal(isValidAndroidPackage('javascript:alert(1)'), false);
});

test('getCoreSetupStatus tracks microG, Aurora, and EMUI notification fix accurately', () => {
  assert.deepEqual(getCoreSetupStatus([]), {
    done: 0,
    total: 3,
    complete: false,
    missingIds: [...CORE_SETUP_STEP_IDS],
  });

  assert.deepEqual(getCoreSetupStatus(['step-microg-install', 'step-aurora']), {
    done: 2,
    total: 3,
    complete: false,
    missingIds: ['step-app-launch'],
  });

  assert.equal(getCoreSetupStatus([...CORE_SETUP_STEP_IDS]).complete, true);
});

test('normalizeNativeApps filters bad entries and sorts alphabetically', () => {
  const apps = normalizeNativeApps([
    { name: 'TikTok', packageName: 'com.zhiliaoapp.musically' },
    { name: 'Bad', packageName: 'not a package!' },
    { name: 'Aurora Store', packageName: 'com.aurora.store', iconDataUrl: 'data:image/png;base64,AAA' },
    { name: 'UnsafeIcon', packageName: 'com.example.app', iconDataUrl: 'javascript:alert(1)' },
  ]);
  assert.equal(apps.length, 3);
  assert.equal(apps[0].name, 'Aurora Store');
  assert.equal(apps[0].iconDataUrl, 'data:image/png;base64,AAA');
  assert.equal(apps[2].iconDataUrl, undefined);
});

test('buildDeviceCloneEntry creates a clean cloned app record with fallback Play link', () => {
  const clone = buildDeviceCloneEntry({
    name: 'WhatsApp',
    packageName: 'com.whatsapp',
    label: 'WhatsApp Business',
    space: 'work',
    note: 'SIM 2',
    now: 1700000000000,
  });
  assert.equal(clone.isClone, true);
  assert.equal(clone.space, 'work');
  assert.equal(clone.androidPackage, 'com.whatsapp');
  assert.equal(clone.monogram, 'WB');
  assert.ok(clone.url.includes('com.whatsapp'));
});
