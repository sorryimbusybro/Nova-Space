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
      className="fixed inset-0 z-50 flex items-end md:items-stretch md:justify-end bg-black/50 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-sheet-title"
    >
      <div
        className="relative flex max-h-[90vh] md:max-h-full w-full md:w-[420px] flex-col overflow-y-auto rounded-t-[28px] md:rounded-none bg-[#F6F7F8] dark:bg-[#1E2024] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="md:hidden mx-auto mt-3 h-1 w-10 rounded-full bg-black/[0.14] dark:bg-white/[0.18]"
          aria-hidden="true"
        />

        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 pt-4 pb-4 md:pt-6">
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
                className="font-display text-xl font-semibold text-[#141618] dark:text-[#F2F3F5] truncate"
              >
                {app.name}
              </h2>
              <p className="mt-0.5 text-[12.5px] text-[#646973] dark:text-[#8E95A2] capitalize tabular-nums">
                {app.category} · {app.space} · {app.launchCount} opens
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close app details"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black/[0.05] dark:bg-white/[0.07] text-[#525761] dark:text-[#A4ABB7] hover:bg-black/[0.09] dark:hover:bg-white/[0.12] transition"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 px-5 pb-5">
          <div className="space-y-1 px-1">
            <p className="text-[14px] leading-relaxed text-[#1C1E22] dark:text-[#E5E8EC]">
              {app.description}
            </p>
            {app.note && (
              <p className="text-[12.5px] text-[#646973] dark:text-[#8E95A2]">
                Note: {app.note}
              </p>
            )}
            <p className="text-[12px] text-[#737882] dark:text-[#7E8592]">
              Last opened {formatRelativeTime(app.lastLaunchedAt)}
            </p>
          </div>

          {/* Primary launch CTAs */}
          <div className="flex flex-col gap-2.5">
            {intentUrl && (
              <a
                href={intentUrl}
                onClick={() => onLaunch(app)}
                className="flex h-11.5 w-full items-center justify-center gap-2 rounded-full bg-[#1FB863] hover:bg-[#19A357] px-4 text-sm font-semibold text-[#07180E] active:scale-[0.98] transition"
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
                className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-white dark:bg-[#282B31] hover:bg-[#ECEEF1] dark:hover:bg-[#31353D] px-4 text-[13.5px] font-medium text-[#141618] dark:text-white shadow-[0_1px_2px_rgba(17,20,24,0.04)] transition"
              >
                <span>Open in browser</span>
                <ExternalLink className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={handleCopyUrl}
                aria-label={`Copy link for ${app.name}`}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white dark:bg-[#282B31] text-[#141618] dark:text-white hover:bg-[#ECEEF1] dark:hover:bg-[#31353D] shadow-[0_1px_2px_rgba(17,20,24,0.04)] transition"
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
                className="flex h-10 items-center justify-center gap-2 rounded-full bg-white dark:bg-[#282B31] px-3 text-[12.5px] font-medium text-[#141618] dark:text-[#ECEEF1] hover:bg-[#ECEEF1] dark:hover:bg-[#31353D] transition"
              >
                <Copy className="h-3.5 w-3.5 text-[#1FB863]" />
                <span>Clone app</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadShortcut}
                className="flex h-10 items-center justify-center gap-2 rounded-full bg-white dark:bg-[#282B31] px-3 text-[12.5px] font-medium text-[#141618] dark:text-[#ECEEF1] hover:bg-[#ECEEF1] dark:hover:bg-[#31353D] transition"
              >
                <Download className="h-3.5 w-3.5 text-[#1FB863]" />
                <span>Phone shortcut</span>
              </button>
            </div>
          </div>

          {app.gmsHint && (
            <div className="rounded-2xl bg-white/80 dark:bg-[#26292F] p-4 text-[12.5px] leading-relaxed text-[#646973] dark:text-[#98A0AD]">
              <strong className="block font-semibold text-[#141618] dark:text-[#F2F3F5] mb-0.5">
                Huawei Nova Y70 tip
              </strong>
              {app.gmsHint}
            </div>
          )}

          {app.embeddable && (
            <div className="space-y-2 px-1">
              <button
                type="button"
                onClick={() => setShowEmbed((prev) => !prev)}
                className="text-xs font-semibold text-[#15803D] dark:text-[#34D37B] hover:underline"
              >
                {showEmbed ? 'Hide preview' : 'Preview inline'}
              </button>
              {showEmbed && (
                <iframe
                  src={app.url}
                  title={`${app.name} preview`}
                  sandbox="allow-scripts allow-same-origin allow-forms"
                  className="h-64 w-full rounded-2xl bg-white shadow-sm"
                />
              )}
            </div>
          )}

          {/* Action List */}
          <div className="divide-y divide-black/[0.05] dark:divide-white/[0.06] rounded-[22px] bg-white dark:bg-[#26292F] px-4 shadow-[0_1px_2px_rgba(17,20,24,0.04)]">
            <button
              type="button"
              onClick={() => onTogglePin(app.id)}
              className="flex h-12.5 w-full items-center justify-between text-[13.5px] text-[#141618] dark:text-[#ECEEF1] hover:text-[#1FB863] transition-colors"
            >
              <span className="inline-flex items-center gap-3">
                {app.pinned ? <PinOff className="h-4 w-4 text-[#737882]" /> : <Pin className="h-4 w-4 text-[#737882]" />}
                <span>{app.pinned ? 'Unpin from top' : 'Pin to top'}</span>
              </span>
              <span className="text-[12px] text-[#737882] dark:text-[#8E95A2]">
                {app.pinned ? 'Pinned' : 'Off'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onToggleNotify(app.id)}
              className="flex h-12.5 w-full items-center justify-between text-[13.5px] text-[#141618] dark:text-[#ECEEF1] hover:text-[#1FB863] transition-colors"
            >
              <span className="inline-flex items-center gap-3">
                {app.notificationsEnabled ? <Bell className="h-4 w-4 text-[#737882]" /> : <BellOff className="h-4 w-4 text-[#737882]" />}
                <span>Reminder alerts</span>
              </span>
              <span className="text-[12px] text-[#737882] dark:text-[#8E95A2]">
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
                className="flex h-12.5 w-full items-center justify-between text-[13.5px] text-[#141618] dark:text-[#ECEEF1] hover:text-[#1FB863] transition-colors"
              >
                <span className="inline-flex items-center gap-3">
                  <Lock className="h-4 w-4 text-[#737882]" />
                  <span>Move to Vault</span>
                </span>
                <span className="text-[12px] text-[#737882] dark:text-[#8E95A2]">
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
                className="flex h-12.5 w-full items-center justify-between text-[13.5px] text-[#141618] dark:text-[#ECEEF1] hover:text-[#1FB863] transition-colors"
              >
                <span className="inline-flex items-center gap-3">
                  <ExternalLink className="h-4 w-4 text-[#737882]" />
                  <span>Restore to home grid</span>
                </span>
                <span className="text-[12px] text-[#737882] dark:text-[#8E95A2]">Personal</span>
              </button>
            )}
          </div>
        </div>

        {/* Footer Edit / Remove */}
        <div className="border-t border-black/[0.05] dark:border-white/[0.05] px-5 py-4 flex items-center justify-between gap-3 pb-safe">
          <button
            type="button"
            onClick={() => onEdit(app)}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-white dark:bg-[#282B31] px-4.5 text-[13px] font-medium text-[#141618] dark:text-white hover:bg-[#ECEEF1] dark:hover:bg-[#31353D] transition"
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>Edit</span>
          </button>

          {confirmDelete ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="h-10 rounded-full px-3 text-xs font-medium text-[#646973] dark:text-[#8E95A2]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDelete(app.id);
                  onClose();
                }}
                className="h-10 rounded-full bg-[#DC2626] px-4 text-xs font-semibold text-white hover:bg-[#B91C1C]"
              >
                Remove
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium text-[#B91C1C] dark:text-[#F87171] hover:bg-[#FEE2E2] dark:hover:bg-[#450A0A]/45 transition"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Remove</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
