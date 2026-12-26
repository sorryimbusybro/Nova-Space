import React, { useEffect } from 'react';
import { ArrowUpRight, Bell, Check, Download, ShieldCheck, X } from 'lucide-react';
import { getCoreSetupStatus } from '../utils/nativeBridge';
import { BrandAppIcon } from './BrandAppIcon';

interface CoreSetupModalProps {
  open: boolean;
  completedStepIds: string[];
  onToggleStep: (stepId: string) => void;
  onDismiss: () => void;
  onOpenAlerts: () => void;
  onOpenStore: () => void;
}

export const CoreSetupModal: React.FC<CoreSetupModalProps> = ({
  open,
  completedStepIds,
  onToggleStep,
  onDismiss,
  onOpenAlerts,
  onOpenStore,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onDismiss();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onDismiss]);

  if (!open) return null;

  const status = getCoreSetupStatus(completedStepIds);
  const hasMicrog = completedStepIds.includes('step-microg-install');
  const hasAurora = completedStepIds.includes('step-aurora');
  const hasEmuiFix = completedStepIds.includes('step-app-launch');

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onDismiss}
      role="dialog"
      aria-modal="true"
      aria-labelledby="core-setup-title"
    >
      <div
        className="w-full sm:max-w-lg max-h-[92vh] flex flex-col overflow-hidden rounded-t-3xl sm:rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#1F2023] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-black/[0.06] dark:border-white/[0.06] px-5 py-4">
          <div className="space-y-0.5">
            <h2
              id="core-setup-title"
              className="font-display text-lg font-semibold text-[#141618] dark:text-[#E8EAED]"
            >
              Required setup for Nova Y70
            </h2>
            <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] tabular-nums">
              Install these once for fast Google apps &amp; alerts ({status.done}/{status.total} done)
            </p>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Close setup prompt"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#6B7280] dark:text-[#9CA3AF] hover:bg-black/[0.06] dark:hover:bg-white/[0.08]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {/* 1. microG */}
          <div className="rounded-2xl border border-black/[0.07] dark:border-white/[0.07] bg-[#F8F9FA] dark:bg-[#282A2E] p-4 space-y-3">
            <div className="flex items-start gap-3">
              <button
                type="button"
                onClick={() => onToggleStep('step-microg-install')}
                aria-pressed={hasMicrog}
                aria-label={hasMicrog ? 'Mark microG incomplete' : 'Mark microG installed'}
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors ${
                  hasMicrog
                    ? 'border-[#1FB863] bg-[#1FB863] text-[#0B1610]'
                    : 'border-[#CBD2DD] dark:border-white/25 hover:border-[#1FB863]'
                }`}
              >
                {hasMicrog && <Check className="h-3.5 w-3.5 stroke-[3]" />}
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#1FB863] shrink-0" aria-hidden="true" />
                  <h3 className="font-display text-sm font-semibold text-[#141618] dark:text-[#E8EAED]">
                    1. microG Services (-hw)
                  </h3>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#5A606B] dark:text-[#9CA3AF]">
                  Best open-source replacement for Google Play Services on Huawei. Low battery drain, zero ads, real push alerts.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 pl-9">
              <a
                href="https://github.com/microg/GmsCore/releases"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#1FB863] hover:bg-[#19A357] px-3 text-xs font-semibold text-[#0B1610] transition-colors"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download microG</span>
              </a>
              <span className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">or Huawei AppGallery</span>
            </div>
          </div>

          {/* 2. Aurora Store */}
          <div className="rounded-2xl border border-black/[0.07] dark:border-white/[0.07] bg-[#F8F9FA] dark:bg-[#282A2E] p-4 space-y-3">
            <div className="flex items-start gap-3">
              <button
                type="button"
                onClick={() => onToggleStep('step-aurora')}
                aria-pressed={hasAurora}
                aria-label={hasAurora ? 'Mark Aurora Store incomplete' : 'Mark Aurora Store installed'}
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors ${
                  hasAurora
                    ? 'border-[#1FB863] bg-[#1FB863] text-[#0B1610]'
                    : 'border-[#CBD2DD] dark:border-white/25 hover:border-[#1FB863]'
                }`}
              >
                {hasAurora && <Check className="h-3.5 w-3.5 stroke-[3]" />}
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="shrink-0">
                    <BrandAppIcon
                      iconKey="aurora"
                      monogram="AS"
                      accentHex="#0F172A"
                      name="Aurora Store"
                      size="sm"
                    />
                  </span>
                  <h3 className="font-display text-sm font-semibold text-[#141618] dark:text-[#E8EAED]">
                    2. Aurora Store
                  </h3>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#5A606B] dark:text-[#9CA3AF]">
                  Ad-free Play Store client. Install and update real YouTube, Instagram, TikTok, Snapchat, and Netflix APKs directly.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 pl-9">
              <a
                href="https://auroraoss.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#1FB863] hover:bg-[#19A357] px-3 text-xs font-semibold text-[#0B1610] transition-colors"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download Aurora</span>
              </a>
              <span className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">Anonymous login works</span>
            </div>
          </div>

          {/* 3. EMUI 12 Push Fix */}
          <div className="rounded-2xl border border-black/[0.07] dark:border-white/[0.07] bg-[#F8F9FA] dark:bg-[#282A2E] p-4 space-y-3">
            <div className="flex items-start gap-3">
              <button
                type="button"
                onClick={() => onToggleStep('step-app-launch')}
                aria-pressed={hasEmuiFix}
                aria-label={hasEmuiFix ? 'Mark EMUI fix incomplete' : 'Mark EMUI fix done'}
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors ${
                  hasEmuiFix
                    ? 'border-[#1FB863] bg-[#1FB863] text-[#0B1610]'
                    : 'border-[#CBD2DD] dark:border-white/25 hover:border-[#1FB863]'
                }`}
              >
                {hasEmuiFix && <Check className="h-3.5 w-3.5 stroke-[3]" />}
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <Bell className="h-4 w-4 text-[#1FB863] shrink-0" aria-hidden="true" />
                  <h3 className="font-display text-sm font-semibold text-[#141618] dark:text-[#E8EAED]">
                    3. Fix EMUI 12 notifications
                  </h3>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#5A606B] dark:text-[#9CA3AF]">
                  Set App Launch to Manual (all 3 ON) and turn off Battery Optimization for microG, Instagram, TikTok, and WhatsApp.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 pl-9">
              <button
                type="button"
                onClick={() => {
                  onDismiss();
                  onOpenAlerts();
                }}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-black/[0.1] dark:border-white/[0.12] px-3 text-xs font-medium text-[#141618] dark:text-[#E8EAED] hover:border-[#1FB863]"
              >
                <span>Open Alerts guide</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Optional bonus */}
          <div className="flex items-center justify-between gap-3 rounded-xl bg-[#F4F5F6] dark:bg-[#26282C] px-3.5 py-2.5 text-xs">
            <span className="text-[#5A606B] dark:text-[#9CA3AF]">
              Optional: <strong className="text-[#141618] dark:text-[#E8EAED]">NewPipe</strong> for ultra-fast ad-free YouTube (no Google login)
            </span>
            <a
              href="https://newpipe.net/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 font-medium text-[#1FB863] hover:underline shrink-0"
            >
              <span>APK</span>
              <ArrowUpRight className="h-3 w-3" />
            </a>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-black/[0.06] dark:border-white/[0.06] px-5 py-3.5">
          <button
            type="button"
            onClick={() => {
              onDismiss();
              onOpenStore();
            }}
            className="text-xs font-medium text-[#1FB863] hover:underline"
          >
            Full checklist in Store
          </button>
          <button
            type="button"
            onClick={onDismiss}
            className="h-10 rounded-xl bg-[#1FB863] hover:bg-[#19A357] px-5 text-sm font-semibold text-[#0B1610] transition-colors"
          >
            {status.complete ? 'All set' : 'Remind me later'}
          </button>
        </div>
      </div>
    </div>
  );
};
