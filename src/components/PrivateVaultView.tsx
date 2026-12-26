import React, { useState } from 'react';
import { ArrowUpRight, Lock, Unlock, ShieldAlert } from 'lucide-react';
import type { AppEntry, VaultConfig } from '../types/space';
import { getAppLaunchHref, hashVaultPin, isAndroidUserAgent, isValidPinFormat } from '../utils/spaceLogic';
import { BrandAppIcon } from './BrandAppIcon';

interface PrivateVaultViewProps {
  apps: AppEntry[];
  vault: VaultConfig;
  isUnlocked: boolean;
  onSetPinHash: (pinHash: string | null) => void;
  onUnlock: () => void;
  onLock: () => void;
  onSelectApp: (app: AppEntry) => void;
  onLaunchApp: (app: AppEntry) => void;
  onMoveIntoVault: (appId: string) => void;
  onRestoreFromVault: (appId: string) => void;
}

export const PrivateVaultView: React.FC<PrivateVaultViewProps> = ({
  apps,
  vault,
  isUnlocked,
  onSetPinHash,
  onUnlock,
  onLock,
  onSelectApp,
  onLaunchApp,
  onMoveIntoVault,
  onRestoreFromVault,
}) => {
  const [pinInput, setPinInput] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');
  const [showChangePin, setShowChangePin] = useState(false);
  const [confirmRemovePin, setConfirmRemovePin] = useState(false);
  const [selectedToMove, setSelectedToMove] = useState('');
  const onAndroid = isAndroidUserAgent();

  const privateApps = apps.filter((a) => a.space === 'private');
  const publicApps = apps.filter((a) => a.space !== 'private');

  const handleSetupPin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidPinFormat(pinInput)) {
      setError('Enter exactly 4 digits.');
      return;
    }
    if (pinInput !== confirmPin) {
      setError('PIN entries do not match.');
      return;
    }
    const hashed = await hashVaultPin(pinInput);
    onSetPinHash(hashed);
    onUnlock();
    setPinInput('');
    setConfirmPin('');
    setError('');
    setShowChangePin(false);
  };

  const handleUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidPinFormat(pinInput)) {
      setError('Enter your 4-digit PIN.');
      return;
    }
    const hashed = await hashVaultPin(pinInput);
    if (hashed !== vault.pinHash) {
      setError('Incorrect PIN. Try again.');
      setPinInput('');
      return;
    }
    onUnlock();
    setPinInput('');
    setError('');
  };

  const handleMoveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedToMove) return;
    onMoveIntoVault(selectedToMove);
    setSelectedToMove('');
  };

  // First-time setup screen
  if (!vault.pinHash) {
    return (
      <div className="mx-auto max-w-md space-y-6 py-8">
        <div className="space-y-2.5 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white dark:bg-[#24262B] text-[#141618] dark:text-[#F2F3F5] shadow-[0_2px_8px_rgba(17,20,24,0.06)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
            <Lock className="h-6 w-6 text-[#1FB863]" />
          </div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-[#141618] dark:text-[#F2F3F5]">
            Private Vault
          </h1>
          <p className="text-[13.5px] leading-relaxed text-[#646973] dark:text-[#8E95A2]">
            Hide sensitive apps behind a 4-digit PIN stored safely on this device as a salted hash.
          </p>
        </div>

        <form
          onSubmit={handleSetupPin}
          className="rounded-3xl bg-white dark:bg-[#24262B] p-6 space-y-4 shadow-[0_1px_2px_rgba(17,20,24,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
        >
          <div>
            <label htmlFor="setup-pin" className="block text-[12px] font-medium text-[#646973] dark:text-[#8E95A2] mb-1.5">
              Create 4-digit PIN
            </label>
            <input
              id="setup-pin"
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4));
                setError('');
              }}
              placeholder="••••"
              className="h-12 w-full rounded-2xl bg-[#F2F3F5] dark:bg-[#1B1C20] px-4 text-center font-mono text-xl tracking-[0.55em] text-[#141618] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1FB863]/50"
            />
          </div>

          <div>
            <label htmlFor="confirm-pin" className="block text-[12px] font-medium text-[#646973] dark:text-[#8E95A2] mb-1.5">
              Confirm PIN
            </label>
            <input
              id="confirm-pin"
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={confirmPin}
              onChange={(e) => {
                setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                setError('');
              }}
              placeholder="••••"
              className="h-12 w-full rounded-2xl bg-[#F2F3F5] dark:bg-[#1B1C20] px-4 text-center font-mono text-xl tracking-[0.55em] text-[#141618] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1FB863]/50"
            />
          </div>

          {error && (
            <p className="text-xs text-[#B91C1C] dark:text-[#F87171]">{error}</p>
          )}

          <button
            type="submit"
            className="h-11.5 w-full rounded-full bg-[#1FB863] hover:bg-[#19A357] text-sm font-semibold text-[#07180E] active:scale-[0.98] transition"
          >
            Enable Private Vault
          </button>
        </form>

        <p className="text-center text-xs leading-relaxed text-[#737882] dark:text-[#8E95A2] px-4">
          Locks this tab inside NovaSpace. For OS-level app hiding on EMUI 12, use Huawei PrivateSpace in phone Settings.
        </p>
      </div>
    );
  }

  // Locked screen
  if (!isUnlocked) {
    return (
      <div className="mx-auto max-w-md space-y-6 py-8">
        <div className="space-y-2.5 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white dark:bg-[#24262B] text-[#141618] dark:text-[#F2F3F5] shadow-[0_2px_8px_rgba(17,20,24,0.06)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
            <Lock className="h-6 w-6 text-[#1FB863]" />
          </div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-[#141618] dark:text-[#F2F3F5]">
            Vault locked
          </h1>
          <p className="text-[13.5px] text-[#646973] dark:text-[#8E95A2] tabular-nums">
            {privateApps.length} {privateApps.length === 1 ? 'hidden app' : 'hidden apps'} inside. Enter your PIN to unlock.
          </p>
        </div>

        <form
          onSubmit={handleUnlockSubmit}
          className="rounded-3xl bg-white dark:bg-[#24262B] p-6 space-y-4 shadow-[0_1px_2px_rgba(17,20,24,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
        >
          <div>
            <label htmlFor="unlock-pin" className="block text-[12px] font-medium text-[#646973] dark:text-[#8E95A2] mb-1.5">
              4-digit PIN
            </label>
            <input
              id="unlock-pin"
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4));
                setError('');
              }}
              placeholder="••••"
              className="h-12 w-full rounded-2xl bg-[#F2F3F5] dark:bg-[#1B1C20] px-4 text-center font-mono text-xl tracking-[0.55em] text-[#141618] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1FB863]/50"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs text-[#B91C1C] dark:text-[#F87171]">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="h-11.5 w-full rounded-full bg-[#1FB863] hover:bg-[#19A357] text-sm font-semibold text-[#07180E] active:scale-[0.98] transition"
          >
            Unlock Vault
          </button>
        </form>
      </div>
    );
  }

  // Unlocked screen
  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-display text-[24px] sm:text-[28px] font-semibold tracking-tight text-[#141618] dark:text-[#F2F3F5]">
            Private Vault
          </h1>
          <p className="text-[13.5px] sm:text-sm text-[#646973] dark:text-[#8E95A2]">
            Apps here stay hidden from your main launcher until unlocked.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowChangePin((v) => !v)}
            className="h-9.5 rounded-full bg-white dark:bg-[#24262B] px-4 text-[12.5px] font-medium text-[#141618] dark:text-[#ECEEF1] hover:bg-[#E5E7EB] dark:hover:bg-[#2E3137] shadow-[0_1px_2px_rgba(17,20,24,0.04)] transition"
          >
            Change PIN
          </button>
          <button
            type="button"
            onClick={onLock}
            className="inline-flex h-9.5 items-center gap-1.5 rounded-full bg-[#141618] hover:bg-[#262A32] dark:bg-[#F2F3F5] dark:hover:bg-white dark:text-[#141618] px-4 text-[12.5px] font-semibold text-white transition"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>Lock Vault</span>
          </button>
        </div>
      </section>

      {/* Move existing app into Vault */}
      <form
        onSubmit={handleMoveSubmit}
        className="flex flex-col sm:flex-row gap-3 rounded-3xl bg-white dark:bg-[#24262B] p-4 shadow-[0_1px_2px_rgba(17,20,24,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
      >
        <label htmlFor="vault-move-select" className="sr-only">
          Choose app to hide
        </label>
        <select
          id="vault-move-select"
          value={selectedToMove}
          onChange={(e) => setSelectedToMove(e.target.value)}
          className="h-10.5 flex-1 rounded-xl bg-[#F2F3F5] dark:bg-[#1B1C20] px-3.5 text-sm text-[#141618] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1FB863]/45"
        >
          <option value="">Choose an app to hide in Vault…</option>
          {publicApps.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name} ({a.space})
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={!selectedToMove}
          className="h-10.5 rounded-full bg-[#1FB863] disabled:opacity-40 hover:bg-[#19A357] px-5 text-[13px] font-semibold text-[#07180E] transition whitespace-nowrap"
        >
          Hide in Vault
        </button>
      </form>

      {/* Change PIN inline panel */}
      {showChangePin && (
        <form
          onSubmit={handleSetupPin}
          className="rounded-3xl bg-white dark:bg-[#24262B] p-5 space-y-3.5 shadow-[0_1px_2px_rgba(17,20,24,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
        >
          <h2 className="font-display text-[15px] font-semibold text-[#141618] dark:text-white">
            Set a new 4-digit PIN
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4));
                setError('');
              }}
              placeholder="New PIN"
              aria-label="New PIN"
              className="h-10.5 rounded-xl bg-[#F2F3F5] dark:bg-[#1B1C20] px-3.5 font-mono text-sm tracking-widest text-[#141618] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1FB863]/45"
            />
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={confirmPin}
              onChange={(e) => {
                setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                setError('');
              }}
              placeholder="Confirm new PIN"
              aria-label="Confirm new PIN"
              className="h-10.5 rounded-xl bg-[#F2F3F5] dark:bg-[#1B1C20] px-3.5 font-mono text-sm tracking-widest text-[#141618] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1FB863]/45"
            />
          </div>
          {error && <p className="text-xs text-[#B91C1C] dark:text-[#F87171]">{error}</p>}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="submit"
              className="h-9 rounded-full bg-[#1FB863] hover:bg-[#19A357] px-4 text-xs font-semibold text-[#07180E]"
            >
              Update PIN
            </button>
            {confirmRemovePin ? (
              <div className="flex items-center gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => setConfirmRemovePin(false)}
                  className="text-[#646973] dark:text-[#8E95A2]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSetPinHash(null);
                    setConfirmRemovePin(false);
                  }}
                  className="font-semibold text-[#B91C1C] dark:text-[#F87171]"
                >
                  Confirm disable
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmRemovePin(true)}
                className="text-xs font-medium text-[#B91C1C] dark:text-[#F87171] hover:underline"
              >
                Disable Vault PIN
              </button>
            )}
          </div>
        </form>
      )}

      {/* Hidden Apps Grid */}
      {privateApps.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-[#24262B] px-6 py-12 text-center space-y-2 shadow-[0_1px_2px_rgba(17,20,24,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
          <ShieldAlert className="mx-auto h-6 w-6 text-[#8E95A2]" aria-hidden="true" />
          <h2 className="font-display text-base font-semibold text-[#141618] dark:text-[#F2F3F5]">
            No apps hidden yet
          </h2>
          <p className="text-[13px] text-[#646973] dark:text-[#8E95A2]">
            Pick any app above or open an app&apos;s menu and choose Move to Vault.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {privateApps.map((app) => (
            <article
              key={app.id}
              className="flex flex-col justify-between rounded-[22px] bg-white dark:bg-[#24262B] p-4.5 shadow-[0_1px_2px_rgba(17,20,24,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
            >
              <div className="flex items-start justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onSelectApp(app)}
                  className="flex flex-1 items-center gap-3 text-left min-w-0"
                >
                  <BrandAppIcon
                    iconKey={app.iconKey}
                    monogram={app.monogram}
                    accentHex={app.accentHex}
                    name={app.name}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <h3 className="font-display text-[15.5px] font-semibold text-[#141618] dark:text-white truncate">
                      {app.name}
                    </h3>
                    <p className="text-[12px] text-[#646973] dark:text-[#8E95A2] capitalize truncate">
                      {app.category} · Private
                    </p>
                  </div>
                </button>
                <a
                  href={getAppLaunchHref(app.url, app.androidPackage, onAndroid)}
                  target={onAndroid && app.androidPackage ? undefined : '_blank'}
                  rel={onAndroid && app.androidPackage ? undefined : 'noopener noreferrer'}
                  onClick={() => onLaunchApp(app)}
                  aria-label={`Open ${app.name}`}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F2F3F5] dark:bg-[#2F3239] text-[#525761] dark:text-[#C8CDD6] hover:bg-[#1FB863] hover:text-[#07180E] transition-colors"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>

              <div className="mt-4 pt-3 border-t border-black/[0.05] dark:border-white/[0.05] flex items-center justify-between text-[12px]">
                <span className="text-[#737882] dark:text-[#8E95A2]">Hidden from launcher</span>
                <button
                  type="button"
                  onClick={() => onRestoreFromVault(app.id)}
                  className="inline-flex items-center gap-1 font-semibold text-[#15803D] dark:text-[#34D37B] hover:underline"
                >
                  <Unlock className="h-3.5 w-3.5" />
                  <span>Restore</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
