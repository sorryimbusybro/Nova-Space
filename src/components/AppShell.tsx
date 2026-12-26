import React from 'react';
import { Bell, BrushCleaning, Grid2x2, Lock, Plus, RefreshCw, Settings, Store } from 'lucide-react';
import type { NavTab } from '../types/space';

interface AppShellProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenAddApp: () => void;
  onSync: () => void;
  onCleanCache: () => void;
  syncing: boolean;
  unreadCount: number;
  isOnline: boolean;
  children: React.ReactNode;
}

const DESKTOP_NAV: { id: NavTab; label: string }[] = [
  { id: 'apps', label: 'Apps' },
  { id: 'gms', label: 'Store' },
  { id: 'notifications', label: 'Alerts' },
  { id: 'vault', label: 'Vault' },
  { id: 'offline', label: 'Settings' },
];

const MOBILE_NAV: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'apps', label: 'Apps', icon: Grid2x2 },
  { id: 'gms', label: 'Store', icon: Store },
  { id: 'notifications', label: 'Alerts', icon: Bell },
  { id: 'vault', label: 'Vault', icon: Lock },
  { id: 'offline', label: 'Settings', icon: Settings },
];

/** Clean GBox-inspired hexagon brand mark rendered as inline SVG. */
const NovaHexMark: React.FC = () => (
  <svg viewBox="0 0 32 32" className="h-7 w-7 shrink-0" aria-hidden="true">
    <path
      d="M16 2.5L28 9.2v13.6L16 29.5 4 22.8V9.2L16 2.5z"
      fill="none"
      stroke="#1FB863"
      strokeWidth="3.2"
      strokeLinejoin="round"
    />
    <path
      d="M12.5 21V11l7 10V11"
      fill="none"
      stroke="#1FB863"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const AppShell: React.FC<AppShellProps> = ({
  activeTab,
  onSelectTab,
  onOpenAddApp,
  onSync,
  onCleanCache,
  syncing,
  unreadCount,
  isOnline,
  children,
}) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F6] text-[#141618] dark:bg-[#1F2023] dark:text-[#E8EAED] transition-colors duration-200">
      {/* Top Bar matching GBox matte header on mobile & clean 3-zone header on desktop */}
      <header className="sticky top-0 z-30 h-[56px] md:h-16 bg-[#F4F5F6]/95 dark:bg-[#1F2023]/95 backdrop-blur-md border-b border-black/[0.06] dark:border-white/[0.05]">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 md:gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Brand mark */}
          <button
            type="button"
            onClick={() => onSelectTab('apps')}
            className="inline-flex items-center gap-2 font-display text-xl font-bold tracking-tight text-[#1FB863] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1FB863] rounded"
          >
            <NovaHexMark />
            <span>NovaSpace</span>
          </button>

          {/* Zone 2: Clean single-line text nav links (desktop) */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
            {DESKTOP_NAV.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1FB863] rounded ${
                    active
                      ? 'text-[#1FB863]'
                      : 'text-[#5A606B] dark:text-[#9CA3AF] hover:text-[#141618] dark:hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'notifications' && unreadCount > 0 && (
                    <span className="ml-1.5 font-mono text-[11px] tabular-nums text-[#1FB863]">
                      {unreadCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Quick GBox utility icons on mobile, single Add App CTA on desktop */}
          <div className="flex items-center gap-1 md:gap-2 shrink-0">
            <button
              type="button"
              onClick={onSync}
              aria-label="Sync app list"
              title="Sync app list"
              className="md:hidden flex h-10 w-10 items-center justify-center rounded-full text-[#3F444D] dark:text-[#D1D5DB] hover:bg-black/[0.06] dark:hover:bg-white/[0.08] transition-colors"
            >
              <RefreshCw className={`h-5 w-5 ${syncing ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onCleanCache}
              aria-label="Clean memory cache"
              title="Clean cache"
              className="md:hidden flex h-10 w-10 items-center justify-center rounded-full text-[#3F444D] dark:text-[#D1D5DB] hover:bg-black/[0.06] dark:hover:bg-white/[0.08] transition-colors"
            >
              <BrushCleaning className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={onOpenAddApp}
              aria-label="Add App"
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full md:rounded-xl bg-[#1FB863] hover:bg-[#19A357] w-10 md:w-auto md:px-4 text-sm font-semibold text-[#0B1610] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1FB863] dark:focus-visible:ring-offset-[#1F2023]"
            >
              <Plus className="h-5 w-5 md:h-4 md:w-4 shrink-0" />
              <span className="hidden md:inline">Add App</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 lg:px-8 pt-4 md:pt-7 pb-24 md:pb-12">
        {!isOnline && (
          <div
            role="status"
            className="mb-4 rounded-xl border border-[#D97706]/35 bg-[#FEF3C7] dark:bg-[#3A280A] px-4 py-2.5 text-xs sm:text-sm text-[#92400E] dark:text-[#FDE68A]"
          >
            Offline — your app grid, Vault, and EMUI setup guide still work.
          </div>
        )}
        {children}
      </main>

      {/* Quiet desktop footer */}
      <footer className="hidden md:block border-t border-black/[0.06] dark:border-white/[0.06] py-5">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8 text-xs text-[#6B7280] dark:text-[#8B929E]">
          <span>NovaSpace · Zero ads · Huawei Nova Y70</span>
          <span>Fast local launcher</span>
        </div>
      </footer>

      {/* Mobile bottom bar matching GBox dark matte dock */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-black/[0.06] dark:border-white/[0.06] bg-[#F4F5F6]/95 dark:bg-[#191A1D]/95 backdrop-blur-md pb-safe"
      >
        <div className="grid grid-cols-5 h-16">
          {MOBILE_NAV.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={active ? 'page' : undefined}
                aria-label={item.label}
                className={`flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors ${
                  active
                    ? 'text-[#1FB863]'
                    : 'text-[#6B7280] dark:text-[#8B929E]'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[11px] font-medium leading-none whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
