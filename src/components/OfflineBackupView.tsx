import React, { useEffect, useRef, useState } from 'react';
import { Download, Moon, RotateCcw, ShieldCheck, Smartphone, Sun, Upload } from 'lucide-react';
import type { NovaSpaceState } from '../types/space';
import type { ThemeMode } from '../hooks/useTheme';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { computeStorageBytes, formatBytes, parseBackupPayload } from '../utils/spaceLogic';

interface OfflineBackupViewProps {
  state: NovaSpaceState;
  isOnline: boolean;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onImportState: (next: NovaSpaceState) => void;
  onResetDefaults: () => void;
  onOpenSetup: () => void;
  onNotifyToast: (msg: string) => void;
}

export const OfflineBackupView: React.FC<OfflineBackupViewProps> = ({
  state,
  isOnline,
  theme,
  onToggleTheme,
  onImportState,
  onResetDefaults,
  onOpenSetup,
  onNotifyToast,
}) => {
  const { isInstallable, isInstalled, isIOS, isHuawei, install } = usePWAInstall();
  const [swActive, setSwActive] = useState(false);
  const [importError, setImportError] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistration().then((reg) => {
        setSwActive(Boolean(reg && (reg.active || reg.installing || reg.waiting)));
      }).catch(() => setSwActive(false));
    }
  }, []);

  const storageBytes = computeStorageBytes(state);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `novaspace-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotifyToast('Exported NovaSpace backup JSON');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError('');
    try {
      const text = await file.text();
      const parsed = parseBackupPayload(text);
      if (!parsed.ok || !parsed.state) {
        setImportError(parsed.error || 'Could not import backup file.');
        return;
      }
      onImportState(parsed.state);
      onNotifyToast(`Restored ${parsed.state.apps.length} apps from backup`);
    } catch {
      setImportError('Failed to read the selected file.');
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="space-y-8">
      <section className="space-y-1 border-b border-black/[0.08] dark:border-white/[0.08] pb-5">
        <h1 className="font-display text-2xl sm:text-[28px] font-semibold tracking-tight text-[#141618] dark:text-[#E8EAED]">
          Settings
        </h1>
        <p className="text-sm text-[#5A606B] dark:text-[#9CA3AF]">
          Install to your Huawei Nova Y70 home screen, switch theme, and back up your apps.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* PWA Install Card */}
        <section className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#282A2E] p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#141618] dark:text-[#E8EAED]">
                Add to home screen
              </h2>
              <p className="mt-0.5 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                {isInstalled
                  ? 'Installed on this device.'
                  : 'Opens full-screen with no browser bar and saves battery.'}
              </p>
            </div>
            <Smartphone className="h-5 w-5 text-[#6B7280] dark:text-[#9CA3AF]" aria-hidden="true" />
          </div>

          {isInstalled ? (
            <p className="text-sm font-medium text-[#15803D] dark:text-[#4ADE80]">
              Installed on this device
            </p>
          ) : isInstallable ? (
            <button
              type="button"
              onClick={install}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#1FB863] hover:bg-[#19A357] px-5 text-sm font-semibold text-[#0B1610] transition-colors"
            >
              <Download className="h-4 w-4" />
              <span>Install NovaSpace</span>
            </button>
          ) : isIOS ? (
            <p className="text-sm leading-relaxed text-[#555C68] dark:text-[#98A0AD]">
              In Safari, tap <strong className="text-[#111318] dark:text-[#F3F5F8]">Share</strong>, scroll down, and tap <strong className="text-[#111318] dark:text-[#F3F5F8]">Add to Home Screen</strong>.
            </p>
          ) : isHuawei ? (
            <p className="text-sm leading-relaxed text-[#555C68] dark:text-[#98A0AD]">
              In Huawei Browser, tap the <strong className="text-[#111318] dark:text-[#F3F5F8]">menu icon</strong> and select <strong className="text-[#111318] dark:text-[#F3F5F8]">Add to home screen</strong>. Works offline immediately once added.
            </p>
          ) : (
            <p className="text-sm leading-relaxed text-[#555C68] dark:text-[#98A0AD]">
              Open your browser&apos;s menu and choose <strong className="text-[#111318] dark:text-[#F3F5F8]">Install app</strong> or <strong className="text-[#111318] dark:text-[#F3F5F8]">Add to home screen</strong> to run NovaSpace standalone on your Nova Y70.
            </p>
          )}
          <div className="pt-2 border-t border-black/[0.06] dark:border-white/[0.06] flex items-center justify-between gap-3">
            <span className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
              microG (-hw) &amp; Aurora Store guide
            </span>
            <button
              type="button"
              onClick={onOpenSetup}
              className="text-xs font-semibold text-[#1FB863] hover:underline shrink-0"
            >
              Open setup
            </button>
          </div>
        </section>

        {/* Appearance & Device Status */}
        <section className="rounded-xl border border-black/[0.08] dark:border-white/[0.08] bg-[#FFFFFF] dark:bg-[#282A2E] p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#111318] dark:text-[#F3F5F8]">
                Display theme
              </h2>
              <p className="text-xs text-[#555C68] dark:text-[#98A0AD]">
                Switch between light outdoor readability and low-glare dark mode.
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-black/[0.1] dark:border-white/[0.1] bg-[#F4F5F6] dark:bg-[#1F2023] px-4 text-xs font-medium text-[#141618] dark:text-white hover:border-[#1FB863] transition-colors shrink-0"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-4 w-4" />
                  <span>Light mode</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4" />
                  <span>Dark mode</span>
                </>
              )}
            </button>
          </div>

          <div className="divide-y divide-[#ECEEF2] dark:divide-[#20252E] border-t border-[#ECEEF2] dark:border-[#20252E] text-sm tabular-nums">
            <div className="flex items-center justify-between py-2.5">
              <span className="text-[#555C68] dark:text-[#98A0AD]">Network connection</span>
              <span className="font-medium text-[#111318] dark:text-[#F3F5F8]">
                {isOnline ? 'Online' : 'Offline (cached)'}
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-[#555C68] dark:text-[#98A0AD]">Offline service worker</span>
              <span className="font-medium text-[#111318] dark:text-[#F3F5F8]">
                {swActive ? 'Registered' : 'Pending reload'}
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-[#555C68] dark:text-[#98A0AD]">Local workspace size</span>
              <span className="font-mono text-xs font-medium text-[#111318] dark:text-[#F3F5F8]">
                {formatBytes(storageBytes)}
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-[#555C68] dark:text-[#98A0AD]">Saved apps &amp; clones</span>
              <span className="font-mono text-xs font-medium text-[#111318] dark:text-[#F3F5F8]">
                {state.apps.length}
              </span>
            </div>
          </div>
        </section>

        {/* Backup & Restore */}
        <section className="rounded-xl border border-black/[0.08] dark:border-white/[0.08] bg-[#FFFFFF] dark:bg-[#282A2E] p-6 space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold text-[#111318] dark:text-[#F3F5F8]">
              Backup &amp; restore
            </h2>
            <p className="text-xs sm:text-sm text-[#555C68] dark:text-[#98A0AD]">
              Save all apps, dual-space clones, GMS checklist progress, and notification settings as a portable JSON file.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#111318] hover:bg-[#272B35] dark:bg-[#F3F5F8] dark:hover:bg-white dark:text-[#0D0F12] px-4 text-xs font-medium text-white transition-colors"
            >
              <Download className="h-4 w-4" />
              <span>Export JSON backup</span>
            </button>

            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
              id="backup-file-input"
            />
            <label
              htmlFor="backup-file-input"
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-black/[0.08] dark:border-white/[0.08] px-4 text-xs font-medium text-[#111318] dark:text-[#F3F5F8] hover:bg-[#ECEEF2] dark:hover:bg-[#1C2027] transition-colors"
            >
              <Upload className="h-4 w-4" />
              <span>Import backup</span>
            </label>
          </div>

          {importError && (
            <p role="alert" className="text-xs text-[#B91C1C] dark:text-[#F87171]">
              {importError}
            </p>
          )}

          <div className="border-t border-[#ECEEF2] dark:border-[#20252E] pt-4 flex items-center justify-between gap-3">
            <span className="text-xs text-[#555C68] dark:text-[#98A0AD]">
              Restore default app list and settings
            </span>
            {confirmReset ? (
              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="text-[#555C68] dark:text-[#98A0AD]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetDefaults();
                    setConfirmReset(false);
                  }}
                  className="font-medium text-[#B91C1C] dark:text-[#F87171]"
                >
                  Confirm reset
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B91C1C] dark:text-[#F87171] hover:underline"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset data</span>
              </button>
            )}
          </div>
        </section>

        {/* Zero-Ad Privacy Summary */}
        <section className="rounded-xl border border-black/[0.08] dark:border-white/[0.08] bg-[#FFFFFF] dark:bg-[#282A2E] p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#111318] dark:text-[#F3F5F8]">
                Zero-ad guarantee
              </h2>
              <p className="mt-0.5 text-xs text-[#555C68] dark:text-[#98A0AD]">
                Built as a clean utility without monetization bloat.
              </p>
            </div>
            <ShieldCheck className="h-5 w-5 text-[#15803D] dark:text-[#4ADE80]" aria-hidden="true" />
          </div>

          <ul className="space-y-2.5 text-sm text-[#555C68] dark:text-[#98A0AD]">
            <li className="flex items-start gap-2.5">
              <span className="font-mono text-xs text-[#111318] dark:text-[#F3F5F8] mt-0.5">01</span>
              <span>No banner ads, pop-up videos, or sponsored app rows anywhere inside NovaSpace.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="font-mono text-xs text-[#111318] dark:text-[#F3F5F8] mt-0.5">02</span>
              <span>No third-party analytics scripts, advertising SDKs, or remote account tracking.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="font-mono text-xs text-[#111318] dark:text-[#F3F5F8] mt-0.5">03</span>
              <span>All custom shortcuts, clones, notes, and your hashed Vault PIN stay solely in local device storage.</span>
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
};
