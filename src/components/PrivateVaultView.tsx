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
        <div className="space-y-2 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#111318] dark:bg-[#F3F5F8] text-white dark:text-[#0D0F12]">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-[#111318] dark:text-[#F3F5F8]">
            Set up Private Vault
          </h1>
          <p className="text-sm text-[#555C68] dark:text-[#98A0AD]">
            Hide sensitive apps behind a local 4-digit PIN, similar to GBox Private Space. Your PIN is stored as a salted SHA-256 hash on this device.
          </p>
        </div>

        <form
          onSubmit={handleSetupPin}
          className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#282A2E] p-6 space-y-4"
        >
          <div>
            <label htmlFor="setup-pin" className="block text-xs font-medium text-[#141618] dark:text-white mb-1.5">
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
              className="h-12 w-full rounded-xl border border-black/[0.1] dark:border-white/[0.1] bg-[#F4F5F6] dark:bg-[#1F2023] px-4 text-center font-mono text-xl tracking-[0.5em] text-[#141618] dark:text-white focus:border-[#1FB863] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="confirm-pin" className="block text-xs font-medium text-[#141618] dark:text-white mb-1.5">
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
              className="h-12 w-full rounded-xl border border-black/[0.1] dark:border-white/[0.1] bg-[#F4F5F6] dark:bg-[#1F2023] px-4 text-center font-mono text-xl tracking-[0.5em] text-[#141618] dark:text-white focus:border-[#1FB863] focus:outline-none"
            />
          </div>

          {error && (
            <p className="text-xs text-[#B91C1C] dark:text-[#F87171]">{error}</p>
          )}

          <button
            type="submit"
            className="h-11 w-full rounded-xl bg-[#1FB863] hover:bg-[#19A357] text-sm font-semibold text-[#0B1610] transition-colors"
          >
            Enable Private Vault
          </button>
        </form>

        <p className="text-center text-xs text-[#555C68] dark:text-[#98A0AD]">
          Note: Local browser PIN locks this view inside NovaSpace. For OS-level app hiding on EMUI 12, use Huawei PrivateSpace in system Settings.
        </p>
      </div>
    );
  }

  // Locked screen
  if (!isUnlocked) {
    return (
      <div className="mx-auto max-w-md space-y-6 py-8">
        <div className="space-y-2 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#111318] dark:bg-[#F3F5F8] text-white dark:text-[#0D0F12]">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-[#111318] dark:text-[#F3F5F8]">
            Private Vault is locked
          </h1>
          <p className="text-sm text-[#555C68] dark:text-[#98A0AD] tabular-nums">
            {privateApps.length} {privateApps.length === 1 ? 'hidden app' : 'hidden apps'} stored inside. Enter your PIN to view.
          </p>
        </div>

        <form
          onSubmit={handleUnlockSubmit}
          className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#282A2E] p-6 space-y-4"
        >
          <div>
            <label htmlFor="unlock-pin" className="block text-xs font-medium text-[#141618] dark:text-white mb-1.5">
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
              className="h-12 w-full rounded-xl border border-black/[0.1] dark:border-white/[0.1] bg-[#F4F5F6] dark:bg-[#1F2023] px-4 text-center font-mono text-xl tracking-[0.5em] text-[#141618] dark:text-white focus:border-[#1FB863] focus:outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs text-[#B91C1C] dark:text-[#F87171]">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="h-11 w-full rounded-xl bg-[#1FB863] hover:bg-[#19A357] text-sm font-semibold text-[#0B1610] transition-colors"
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
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-[#E1E4EA] dark:border-[#252A33] pb-6">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#111318] dark:text-[#F3F5F8]">
            Private Vault
          </h1>
          <p className="text-sm text-[#555C68] dark:text-[#98A0AD]">
            Apps inside this vault stay hidden from your main launcher until unlocked.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowChangePin((v) => !v)}
            className="h-10 rounded-lg border border-[#E1E4EA] dark:border-[#252A33] px-4 text-xs font-medium text-[#111318] dark:text-[#F3F5F8] hover:bg-[#ECEEF2] dark:hover:bg-[#1C2027]"
          >
            Change PIN
          </button>
          <button
            type="button"
            onClick={onLock}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#111318] hover:bg-[#272B35] dark:bg-[#F3F5F8] dark:hover:bg-white dark:text-[#0D0F12] px-4 text-xs font-medium text-white"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>Lock Vault</span>
          </button>
        </div>
      </section>

      {/* Move existing app into Vault */}
      <form
        onSubmit={handleMoveSubmit}
        className="flex flex-col sm:flex-row gap-3 rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#282A2E] p-4"
      >
        <label htmlFor="vault-move-select" className="sr-only">
          Choose app to hide
        </label>
        <select
          id="vault-move-select"
          value={selectedToMove}
          onChange={(e) => setSelectedToMove(e.target.value)}
          className="h-10 flex-1 rounded-xl border border-black/[0.1] dark:border-white/[0.1] bg-[#F4F5F6] dark:bg-[#1F2023] px-3 text-sm text-[#141618] dark:text-white focus:border-[#1FB863] focus:outline-none"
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
          className="h-10 rounded-xl bg-[#1FB863] disabled:opacity-40 hover:bg-[#19A357] px-5 text-sm font-semibold text-[#0B1610] transition-colors whitespace-nowrap"
        >
          Hide in Vault
        </button>
      </form>

      {/* Change PIN inline panel */}
      {showChangePin && (
        <form
          onSubmit={handleSetupPin}
          className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#282A2E] p-5 space-y-3"
        >
          <h2 className="font-display text-sm font-semibold text-[#141618] dark:text-white">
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
              className="h-10 rounded-xl border border-black/[0.1] dark:border-white/[0.1] bg-[#F4F5F6] dark:bg-[#1F2023] px-3 font-mono text-sm tracking-widest text-[#141618] dark:text-white focus:border-[#1FB863] focus:outline-none"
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
              className="h-10 rounded-xl border border-black/[0.1] dark:border-white/[0.1] bg-[#F4F5F6] dark:bg-[#1F2023] px-3 font-mono text-sm tracking-widest text-[#141618] dark:text-white focus:border-[#1FB863] focus:outline-none"
            />
          </div>
          {error && <p className="text-xs text-[#B91C1C] dark:text-[#F87171]">{error}</p>}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="submit"
              className="h-9 rounded-xl bg-[#1FB863] hover:bg-[#19A357] px-4 text-xs font-semibold text-[#0B1610]"
            >
              Update PIN
            </button>
            {confirmRemovePin ? (
              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setConfirmRemovePin(false)}
                  className="text-[#555C68]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSetPinHash(null);
                    setConfirmRemovePin(false);
                  }}
                  className="font-medium text-[#B91C1C]"
                >
                  Confirm disable PIN
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmRemovePin(true)}
                className="text-xs text-[#B91C1C] dark:text-[#F87171] hover:underline"
              >
                Disable Vault PIN
              </button>
            )}
          </div>
        </form>
      )}

      {/* Hidden Apps Grid */}
      {privateApps.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#CBD2DD] dark:border-[#323945] bg-[#FFFFFF] dark:bg-[#15181D] px-6 py-12 text-center space-y-2">
          <ShieldAlert className="mx-auto h-6 w-6 text-[#555C68] dark:text-[#98A0AD]" aria-hidden="true" />
          <h2 className="font-display text-base font-semibold text-[#111318] dark:text-[#F3F5F8]">
            No apps hidden yet
          </h2>
          <p className="text-sm text-[#555C68] dark:text-[#98A0AD]">
            Pick any app above or open an app&apos;s details sheet and choose &quot;Move to Private Vault&quot;.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {privateApps.map((app) => (
            <article
              key={app.id}
              className="flex flex-col justify-between rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#282A2E] p-4"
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
                    <h3 className="font-display text-base font-semibold text-[#141618] dark:text-white truncate">
                      {app.name}
                    </h3>
                    <p className="text-xs text-[#5F6368] dark:text-[#A1A6AE] capitalize truncate">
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
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#5F6368] dark:text-[#A1A6AE] hover:bg-black/[0.05] dark:hover:bg-white/[0.08]"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>

              <div className="mt-4 pt-3 border-t border-black/[0.06] dark:border-white/[0.06] flex items-center justify-between text-xs">
                <span className="text-[#5F6368] dark:text-[#A1A6AE]">Hidden from main launcher</span>
                <button
                  type="button"
                  onClick={() => onRestoreFromVault(app.id)}
                  className="inline-flex items-center gap-1 font-medium text-[#1FB863] hover:underline"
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
