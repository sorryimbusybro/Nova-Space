import React, { useEffect, useState } from 'react';
import {
  Bell,
  BellOff,
  Check,
  Copy,
  Download,
  ExternalLink,
  Lock,
  Pencil,
  Pin,
  PinOff,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import type { AppEntry, SpaceProfile } from '../types/space';
import { buildAndroidIntentUrl, buildShortcutHtml, formatRelativeTime } from '../utils/spaceLogic';
import { BrandAppIcon } from './BrandAppIcon';

interface AppDetailSheetProps {
  app: AppEntry | null;
  onClose: () => void;
  onLaunch: (app: AppEntry) => void;
  onTogglePin: (appId: string) => void;
  onToggleNotify: (appId: string) => void;
  onOpenClone: (source: AppEntry) => void;
  onMoveSpace: (appId: string, space: SpaceProfile) => void;
  onEdit: (app: AppEntry) => void;
  onDelete: (appId: string) => void;
  onNotifyToast: (msg: string) => void;
  vaultConfigured: boolean;
}

export const AppDetailSheet: React.FC<AppDetailSheetProps> = ({
  app,
  onClose,
  onLaunch,
  onTogglePin,
  onToggleNotify,
  onOpenClone,
  onMoveSpace,
  onEdit,
  onDelete,
  onNotifyToast,
  vaultConfigured,
}) => {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showEmbed, setShowEmbed] = useState(false);

  useEffect(() => {
    if (app) {
      setConfirmDelete(false);
      setCopied(false);
      setShowEmbed(false);
    }
  }, [app]);

  useEffect(() => {
    if (!app) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [app, onClose]);

  if (!app) return null;

  const intentUrl = buildAndroidIntentUrl(app.url, app.androidPackage);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(app.url);
      setCopied(true);
      onNotifyToast(`Copied link for ${app.name}`);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotifyToast('Copy failed.');
    }
  };

  const handleDownloadShortcut = () => {
    const html = buildShortcutHtml(app.name, app.url, app.androidPackage);
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeFile = app.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'shortcut';
    a.href = url;
    a.download = `${safeFile}.html`;
    a.click();
    URL.revokeObjectURL(url);
    onNotifyToast(`Saved shortcut file for ${app.name}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-stretch md:justify-end bg-black/45 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-sheet-title"
    >
      <div
        className="relative flex max-h-[90vh] md:max-h-full w-full md:w-[420px] flex-col overflow-y-auto rounded-t-3xl md:rounded-none border-t md:border-t-0 md:border-l border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#1F2023] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="md:hidden mx-auto mt-3 h-1.5 w-10 rounded-full bg-black/[0.15] dark:bg-white/[0.18]"
          aria-hidden="true"
        />

        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-black/[0.08] dark:border-white/[0.08] px-6 py-5">
          <div className="flex items-center gap-3.5 min-w-0">
            <BrandAppIcon
              iconKey={app.iconKey}
              monogram={app.monogram}
              accentHex={app.accentHex}
              name={app.name}
              size="md"
            />
            <div className="min-w-0">
              <h2
                id="app-sheet-title"
                className="font-display text-xl font-semibold text-[#141618] dark:text-[#E8EAED] truncate"
              >
                {app.name}
              </h2>
              <p className="mt-0.5 text-xs text-[#6B7280] dark:text-[#9CA3AF] capitalize tabular-nums">
                {app.category} · {app.space} · {app.launchCount} opens
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close app details"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#6B7280] hover:bg-black/[0.06] dark:text-[#9CA3AF] dark:hover:bg-white/[0.08]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 px-6 py-5">
          <div className="space-y-1.5">
            <p className="text-sm leading-relaxed text-[#141618] dark:text-[#E8EAED]">
              {app.description}
            </p>
            {app.note && (
              <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                Account note: {app.note}
              </p>
            )}
            <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
              Last opened: {formatRelativeTime(app.lastLaunchedAt)}
            </p>
          </div>

          {/* Primary launch CTAs */}
          <div className="flex flex-col gap-2.5">
            {intentUrl && (
              <a
                href={intentUrl}
                onClick={() => onLaunch(app)}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1FB863] hover:bg-[#19A357] px-4 text-sm font-semibold text-[#0B1610] transition-colors"
              >
                <Smartphone className="h-4 w-4" />
                <span>Open native app</span>
              </a>
            )}
            <div className="flex gap-2">
              <a
                href={app.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onLaunch(app)}
                className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-black/[0.1] dark:border-white/[0.12] bg-[#F4F5F6] dark:bg-[#2A2C30] hover:bg-[#E8EAED] dark:hover:bg-[#34373D] px-4 text-sm font-medium text-[#141618] dark:text-white transition-colors"
              >
                <span>Open in browser</span>
                <ExternalLink className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={handleCopyUrl}
                aria-label={`Copy link for ${app.name}`}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-black/[0.1] dark:border-white/[0.12] text-[#141618] dark:text-white hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors"
              >
                {copied ? <Check className="h-4 w-4 text-[#1FB863]" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenClone(app);
                }}
                className="flex h-10 items-center justify-center gap-2 rounded-xl border border-black/[0.08] dark:border-white/[0.1] bg-[#F8F9FA] dark:bg-[#26282C] px-3 text-xs font-medium text-[#141618] dark:text-[#E8EAED] hover:border-[#1FB863] transition-colors"
              >
                <Copy className="h-3.5 w-3.5 text-[#1FB863]" />
                <span>Clone app</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadShortcut}
                className="flex h-10 items-center justify-center gap-2 rounded-xl border border-black/[0.08] dark:border-white/[0.1] bg-[#F8F9FA] dark:bg-[#26282C] px-3 text-xs font-medium text-[#141618] dark:text-[#E8EAED] hover:border-[#1FB863] transition-colors"
              >
                <Download className="h-3.5 w-3.5 text-[#1FB863]" />
                <span>Phone shortcut</span>
              </button>
            </div>
          </div>

          {app.gmsHint && (
            <div className="rounded-xl bg-[#F4F5F6] dark:bg-[#282A2E] p-3.5 text-xs leading-relaxed text-[#5F6368] dark:text-[#A1A6AE]">
              <strong className="block font-medium text-[#141618] dark:text-white mb-0.5">
                Huawei Nova Y70 tip
              </strong>
              {app.gmsHint}
            </div>
          )}

          {app.embeddable && (
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setShowEmbed((prev) => !prev)}
                className="text-xs font-medium text-[#1FB863] hover:underline"
              >
                {showEmbed ? 'Hide preview' : 'Preview inline'}
              </button>
              {showEmbed && (
                <iframe
                  src={app.url}
                  title={`${app.name} preview`}
                  sandbox="allow-scripts allow-same-origin allow-forms"
                  className="h-64 w-full rounded-xl border border-black/[0.08] dark:border-white/[0.1] bg-white"
                />
              )}
            </div>
          )}

          {/* Action List */}
          <div className="divide-y divide-black/[0.06] dark:divide-white/[0.06] border-y border-black/[0.06] dark:border-white/[0.06]">
            <button
              type="button"
              onClick={() => onTogglePin(app.id)}
              className="flex h-12 w-full items-center justify-between text-sm text-[#141618] dark:text-[#E8EAED] hover:text-[#1FB863] transition-colors"
            >
              <span className="inline-flex items-center gap-3">
                {app.pinned ? <PinOff className="h-4 w-4" /> : <Pin className="h-4 w-4" />}
                <span>{app.pinned ? 'Unpin from top' : 'Pin to top'}</span>
              </span>
              <span className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                {app.pinned ? 'Pinned' : 'Off'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onToggleNotify(app.id)}
              className="flex h-12 w-full items-center justify-between text-sm text-[#141618] dark:text-[#E8EAED] hover:text-[#1FB863] transition-colors"
            >
              <span className="inline-flex items-center gap-3">
                {app.notificationsEnabled ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
                <span>Reminder alerts</span>
              </span>
              <span className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                {app.notificationsEnabled ? 'On' : 'Muted'}
              </span>
            </button>

            {app.space !== 'private' ? (
              <button
                type="button"
                onClick={() => {
                  onMoveSpace(app.id, 'private');
                  onClose();
                }}
                className="flex h-12 w-full items-center justify-between text-sm text-[#141618] dark:text-[#E8EAED] hover:text-[#1FB863] transition-colors"
              >
                <span className="inline-flex items-center gap-3">
                  <Lock className="h-4 w-4" />
                  <span>Move to Vault</span>
                </span>
                <span className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                  {vaultConfigured ? 'PIN locked' : 'Set PIN'}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onMoveSpace(app.id, 'personal');
                  onClose();
                }}
                className="flex h-12 w-full items-center justify-between text-sm text-[#141618] dark:text-[#E8EAED] hover:text-[#1FB863] transition-colors"
              >
                <span className="inline-flex items-center gap-3">
                  <ExternalLink className="h-4 w-4" />
                  <span>Restore to home grid</span>
                </span>
                <span className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">Personal</span>
              </button>
            )}
          </div>
        </div>

        {/* Footer Edit / Remove */}
        <div className="border-t border-black/[0.08] dark:border-white/[0.08] px-6 py-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onEdit(app)}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-black/[0.1] dark:border-white/[0.12] px-4 text-sm font-medium text-[#141618] dark:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors"
          >
            <Pencil className="h-4 w-4" />
            <span>Edit</span>
          </button>

          {confirmDelete ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="h-10 rounded-lg px-3 text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDelete(app.id);
                  onClose();
                }}
                className="h-10 rounded-lg bg-[#B91C1C] px-4 text-xs font-medium text-white hover:bg-[#991B1B]"
              >
                Remove
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-[#B91C1C] dark:text-[#F87171] hover:bg-[#FEE2E2] dark:hover:bg-[#450A0A]/40 transition-colors"
            >
              <Trash2 className="h-4 w-4" />
              <span>Remove</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
