import React, { useEffect, useRef, useState } from 'react';
import { Check, Download, Moon, RotateCcw, ShieldCheck, Smartphone, Sun, Upload } from 'lucide-react';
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
    <div className="space-y-7">
      <section className="space-y-1">
        <h1 className="font-display text-[24px] sm:text-[28px] font-semibold tracking-tight text-[#141618] dark:text-[#F2F3F5]">
          Settings
        </h1>
        <p className="text-[13.5px] sm:text-sm text-[#646973] dark:text-[#8E95A2]">
          Add to your Nova Y70 home screen, switch theme, and back up your apps.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4.5">
        {/* PWA Install Card */}
        <section className="rounded-3xl bg-white dark:bg-[#24262B] p-6 space-y-4 shadow-[0_1px_2px_rgba(17,20,24,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-[17px] font-semibold text-[#141618] dark:text-[#F2F3F5]">
                Add to home screen
              </h2>
              <p className="mt-0.5 text-[12.5px] text-[#646973] dark:text-[#8E95A2]">
                {isInstalled
                  ? 'Installed on this device.'
                  : 'Opens full-screen with no browser bar and saves battery.'}
              </p>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F2F3F5] dark:bg-[#2E3137] text-[#525761] dark:text-[#A4ABB7]">
              <Smartphone className="h-[18px] w-[18px]" aria-hidden="true" />
            </span>
          </div>

          {isInstalled ? (
            <p className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#15803D] dark:text-[#4ADE80]">
              <Check className="h-4 w-4 stroke-[2.5]" />
              <span>Installed on this device</span>
            </p>
          ) : isInstallable ? (
            <button
              type="button"
              onClick={install}
              className="inline-flex h-10.5 items-center gap-2 rounded-full bg-[#1FB863] hover:bg-[#19A357] px-5 text-[13.5px] font-semibold text-[#07180E] active:scale-[0.97] transition"
            >
              <Download className="h-4 w-4" />
              <span>Install NovaSpace</span>
            </button>
          ) : isIOS ? (
            <p className="text-[13.5px] leading-relaxed text-[#646973] dark:text-[#98A0AD]">
              In Safari, tap <strong className="text-[#141618] dark:text-[#F2F3F5]">Share</strong> and choose <strong className="text-[#141618] dark:text-[#F2F3F5]">Add to Home Screen</strong>.
            </p>
          ) : isHuawei ? (
            <p className="text-[13.5px] leading-relaxed text-[#646973] dark:text-[#98A0AD]">
              In Huawei Browser, tap the <strong className="text-[#141618] dark:text-[#F2F3F5]">menu icon</strong> and pick <strong className="text-[#141618] dark:text-[#F2F3F5]">Add to home screen</strong>.
            </p>
          ) : (
            <p className="text-[13.5px] leading-relaxed text-[#646973] dark:text-[#98A0AD]">
              Open your browser&apos;s menu and choose <strong className="text-[#141618] dark:text-[#F2F3F5]">Install app</strong> or <strong className="text-[#141618] dark:text-[#F2F3F5]">Add to home screen</strong>.
            </p>
          )}

          <div className="pt-3 border-t border-black/[0.05] dark:border-white/[0.05] flex items-center justify-between gap-3">
            <span className="text-[12.5px] text-[#646973] dark:text-[#8E95A2]">
              microG (-hw) &amp; Aurora Store guide
            </span>
            <button
              type="button"
              onClick={onOpenSetup}
              className="text-[12.5px] font-semibold text-[#15803D] dark:text-[#34D37B] hover:underline shrink-0"
            >
              Open setup
            </button>
          </div>
        </section>

        {/* Appearance & Device Status */}
        <section className="rounded-3xl bg-white dark:bg-[#24262B] p-6 space-y-4 shadow-[0_1px_2px_rgba(17,20,24,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-[17px] font-semibold text-[#141618] dark:text-[#F2F3F5]">
                Appearance
              </h2>
              <p className="text-[12.5px] text-[#646973] dark:text-[#8E95A2]">
                Switch between light and dark themes.
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[#F2F3F5] dark:bg-[#2F3239] hover:bg-[#E5E7EB] dark:hover:bg-[#383C44] px-4 text-[12.5px] font-medium text-[#141618] dark:text-[#F2F3F5] active:scale-[0.97] transition shrink-0"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-4 w-4 text-[#FBBF24]" />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-[#525761]" />
                  <span>Dark</span>
                </>
              )}
            </button>
          </div>

          <div className="divide-y divide-black/[0.05] dark:divide-white/[0.05] border-t border-black/[0.05] dark:border-white/[0.05] text-[13.5px] tabular-nums">
            <div className="flex items-center justify-between py-2.5">
              <span className="text-[#646973] dark:text-[#8E95A2]">Connection</span>
              <span className="font-medium text-[#141618] dark:text-[#F2F3F5]">
                {isOnline ? 'Online' : 'Offline (cached)'}
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-[#646973] dark:text-[#8E95A2]">Offline worker</span>
              <span className="font-medium text-[#141618] dark:text-[#F2F3F5]">
                {swActive ? 'Active' : 'Pending reload'}
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-[#646973] dark:text-[#8E95A2]">Storage used</span>
              <span className="font-mono text-xs font-medium text-[#141618] dark:text-[#F2F3F5]">
                {formatBytes(storageBytes)}
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-[#646973] dark:text-[#8E95A2]">Saved apps &amp; clones</span>
              <span className="font-mono text-xs font-medium text-[#141618] dark:text-[#F2F3F5]">
                {state.apps.length}
              </span>
            </div>
          </div>
        </section>

        {/* Backup & Restore */}
        <section className="rounded-3xl bg-white dark:bg-[#24262B] p-6 space-y-4 shadow-[0_1px_2px_rgba(17,20,24,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
          <div className="space-y-1">
            <h2 className="font-display text-[17px] font-semibold text-[#141618] dark:text-[#F2F3F5]">
              Backup &amp; restore
            </h2>
            <p className="text-[13px] text-[#646973] dark:text-[#8E95A2]">
              Export your apps, clones, setup progress, and alert preferences as a JSON file.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[#141618] hover:bg-[#262A32] dark:bg-[#F2F3F5] dark:hover:bg-white dark:text-[#141618] px-4.5 text-[12.5px] font-semibold text-white active:scale-[0.97] transition"
            >
              <Download className="h-4 w-4" />
              <span>Export backup</span>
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
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-[#F2F3F5] dark:bg-[#2F3239] hover:bg-[#E5E7EB] dark:hover:bg-[#383C44] px-4.5 text-[12.5px] font-medium text-[#141618] dark:text-[#ECEEF1] transition"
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

          <div className="border-t border-black/[0.05] dark:border-white/[0.05] pt-4 flex items-center justify-between gap-3">
            <span className="text-[12.5px] text-[#646973] dark:text-[#8E95A2]">
              Restore default app list
            </span>
            {confirmReset ? (
              <div className="flex items-center gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="text-[#646973] dark:text-[#8E95A2]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetDefaults();
                    setConfirmReset(false);
                  }}
                  className="font-semibold text-[#B91C1C] dark:text-[#F87171]"
                >
                  Confirm reset
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#B91C1C] dark:text-[#F87171] hover:underline"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset data</span>
              </button>
            )}
          </div>
        </section>

        {/* Zero-Ad Privacy Summary */}
        <section className="rounded-3xl bg-white dark:bg-[#24262B] p-6 space-y-4 shadow-[0_1px_2px_rgba(17,20,24,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-[17px] font-semibold text-[#141618] dark:text-[#F2F3F5]">
                Zero-ad guarantee
              </h2>
              <p className="mt-0.5 text-[12.5px] text-[#646973] dark:text-[#8E95A2]">
                Built as a clean everyday launcher with zero bloat.
              </p>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1FB863]/14 text-[#15803D] dark:text-[#34D37B]">
              <ShieldCheck className="h-[18px] w-[18px]" aria-hidden="true" />
            </span>
          </div>

          <ul className="space-y-3 text-[13.5px] text-[#646973] dark:text-[#98A0AD]">
            <li className="flex items-start gap-2.5">
              <Check className="h-4 w-4 shrink-0 text-[#1FB863] mt-0.5 stroke-[2.5]" aria-hidden="true" />
              <span>Zero banner ads, pop-ups, or sponsored rows.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Check className="h-4 w-4 shrink-0 text-[#1FB863] mt-0.5 stroke-[2.5]" aria-hidden="true" />
              <span>No analytics scripts, ad SDKs, or remote account tracking.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Check className="h-4 w-4 shrink-0 text-[#1FB863] mt-0.5 stroke-[2.5]" aria-hidden="true" />
              <span>All shortcuts, clones, notes, and your hashed PIN stay on your phone.</span>
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
};
