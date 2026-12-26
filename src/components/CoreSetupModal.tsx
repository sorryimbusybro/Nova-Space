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
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
      onClick={onDismiss}
      role="dialog"
      aria-modal="true"
      aria-labelledby="core-setup-title"
    >
      <div
        className="w-full sm:max-w-lg max-h-[92vh] flex flex-col overflow-hidden rounded-t-[28px] sm:rounded-3xl bg-[#F6F7F8] dark:bg-[#1E2024] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="sm:hidden mx-auto mt-3 h-1 w-10 rounded-full bg-black/[0.14] dark:bg-white/[0.18]"
          aria-hidden="true"
        />

        <div className="flex items-start justify-between gap-3 px-5 pt-4 pb-3.5 sm:pt-5">
          <div className="space-y-0.5">
            <h2
              id="core-setup-title"
              className="font-display text-[19px] font-semibold tracking-tight text-[#141618] dark:text-[#F2F3F5]"
            >
              Setup for Nova Y70
            </h2>
            <p className="text-[12.5px] text-[#646973] dark:text-[#8E95A2] tabular-nums">
              Install once for fast apps &amp; alerts · {status.done}/{status.total} done
            </p>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Close setup prompt"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black/[0.05] dark:bg-white/[0.07] text-[#525761] dark:text-[#A4ABB7] hover:bg-black/[0.09] dark:hover:bg-white/[0.12] transition"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-3">
          {/* Single clean grouped sheet instead of 3 nested boxes */}
          <div className="divide-y divide-black/[0.05] dark:divide-white/[0.06] rounded-[22px] bg-white dark:bg-[#26292F] shadow-[0_1px_2px_rgba(17,20,24,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] overflow-hidden">
            {/* 1. microG */}
            <div className="p-4 space-y-3">
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => onToggleStep('step-microg-install')}
                  aria-pressed={hasMicrog}
                  aria-label={hasMicrog ? 'Mark microG incomplete' : 'Mark microG installed'}
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition ${
                    hasMicrog
                      ? 'border-[#1FB863] bg-[#1FB863] text-[#07180E]'
                      : 'border-[#CBD0D8] dark:border-white/25 hover:border-[#1FB863]'
                  }`}
                >
                  {hasMicrog && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                </button>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-[#1FB863] shrink-0" aria-hidden="true" />
                    <h3 className="font-display text-[14.5px] font-semibold text-[#141618] dark:text-[#F2F3F5]">
                      microG Services (-hw)
                    </h3>
                  </div>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-[#646973] dark:text-[#98A0AD]">
                    Open-source Google Play Services for Huawei. Low battery use, zero ads, and reliable push alerts.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 pl-9">
                <a
                  href="https://github.com/microg/GmsCore/releases"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8.5 items-center gap-1.5 rounded-full bg-[#1FB863] hover:bg-[#19A357] px-3.5 text-[12px] font-semibold text-[#07180E] transition"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download microG</span>
                </a>
                <span className="text-[11.5px] text-[#737882] dark:text-[#8E95A2]">or Huawei AppGallery</span>
              </div>
            </div>

            {/* 2. Aurora Store */}
            <div className="p-4 space-y-3">
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => onToggleStep('step-aurora')}
                  aria-pressed={hasAurora}
                  aria-label={hasAurora ? 'Mark Aurora Store incomplete' : 'Mark Aurora Store installed'}
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition ${
                    hasAurora
                      ? 'border-[#1FB863] bg-[#1FB863] text-[#07180E]'
                      : 'border-[#CBD0D8] dark:border-white/25 hover:border-[#1FB863]'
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
                    <h3 className="font-display text-[14.5px] font-semibold text-[#141618] dark:text-[#F2F3F5]">
                      Aurora Store
                    </h3>
                  </div>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-[#646973] dark:text-[#98A0AD]">
                    Ad-free Play Store client. Install and update real YouTube, Instagram, TikTok, Snapchat, and Netflix APKs.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 pl-9">
                <a
                  href="https://auroraoss.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8.5 items-center gap-1.5 rounded-full bg-[#1FB863] hover:bg-[#19A357] px-3.5 text-[12px] font-semibold text-[#07180E] transition"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download Aurora</span>
                </a>
                <span className="text-[11.5px] text-[#737882] dark:text-[#8E95A2]">Anonymous login works</span>
              </div>
            </div>

            {/* 3. EMUI 12 Push Fix */}
            <div className="p-4 space-y-3">
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => onToggleStep('step-app-launch')}
                  aria-pressed={hasEmuiFix}
                  aria-label={hasEmuiFix ? 'Mark EMUI fix incomplete' : 'Mark EMUI fix done'}
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition ${
                    hasEmuiFix
                      ? 'border-[#1FB863] bg-[#1FB863] text-[#07180E]'
                      : 'border-[#CBD0D8] dark:border-white/25 hover:border-[#1FB863]'
                  }`}
                >
                  {hasEmuiFix && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                </button>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Bell className="h-4 w-4 text-[#1FB863] shrink-0" aria-hidden="true" />
                    <h3 className="font-display text-[14.5px] font-semibold text-[#141618] dark:text-[#F2F3F5]">
                      Fix EMUI 12 notifications
                    </h3>
                  </div>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-[#646973] dark:text-[#98A0AD]">
                    Set App Launch to Manual (all 3 on) and disable Battery Optimization for microG, Instagram, TikTok, and WhatsApp.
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
                  className="inline-flex h-8.5 items-center gap-1 rounded-full bg-[#F2F3F5] dark:bg-[#32363E] hover:bg-[#E5E7EB] dark:hover:bg-[#3C414A] px-3.5 text-[12px] font-medium text-[#141618] dark:text-[#ECEEF1] transition"
                >
                  <span>Open Alerts guide</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Optional bonus row */}
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/80 dark:bg-[#26292F]/80 px-4 py-3 text-[12px]">
            <span className="text-[#646973] dark:text-[#98A0AD]">
              Optional: <strong className="text-[#141618] dark:text-[#F2F3F5]">NewPipe</strong> — ad-free YouTube
            </span>
            <a
              href="https://newpipe.net/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 font-semibold text-[#15803D] dark:text-[#34D37B] hover:underline shrink-0"
            >
              <span>APK</span>
              <ArrowUpRight className="h-3 w-3" />
            </a>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-t border-black/[0.05] dark:border-white/[0.05] pb-safe">
          <button
            type="button"
            onClick={() => {
              onDismiss();
              onOpenStore();
            }}
            className="text-[12.5px] font-semibold text-[#15803D] dark:text-[#34D37B] hover:underline"
          >
            Full checklist
          </button>
          <button
            type="button"
            onClick={onDismiss}
            className="h-10 rounded-full bg-[#1FB863] hover:bg-[#19A357] px-5 text-[13.5px] font-semibold text-[#07180E] active:scale-[0.97] transition"
          >
            {status.complete ? 'All set' : 'Remind me later'}
          </button>
        </div>
      </div>
    </div>
  );
};
