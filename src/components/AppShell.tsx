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
    <div className="min-h-screen flex flex-col bg-[#F2F3F5] text-[#141618] dark:bg-[#191A1D] dark:text-[#ECEEF1] transition-colors duration-200">
      {/* Compact sticky top bar */}
      <header className="sticky top-0 z-30 h-[56px] md:h-16 bg-[#F2F3F5]/90 dark:bg-[#191A1D]/90 backdrop-blur-lg">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 md:gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Brand mark */}
          <button
            type="button"
            onClick={() => onSelectTab('apps')}
            className="inline-flex items-center gap-2 font-display text-[19px] sm:text-xl font-bold tracking-tight text-[#141618] dark:text-[#F2F3F5] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1FB863] rounded-lg"
          >
            <NovaHexMark />
            <span>NovaSpace</span>
          </button>

          {/* Zone 2: Clean single-line text nav links with crisp active underline (desktop) */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
            {DESKTOP_NAV.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative py-2.5 text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1FB863] rounded ${
                    active
                      ? 'text-[#141618] dark:text-white'
                      : 'text-[#646973] dark:text-[#8E95A2] hover:text-[#141618] dark:hover:text-[#ECEEF1]'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'notifications' && unreadCount > 0 && (
                    <span className="ml-1.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#1FB863]/16 px-1 text-[10.5px] font-semibold tabular-nums text-[#15803D] dark:text-[#4ADE80]">
                      {unreadCount}
                    </span>
                  )}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#1FB863]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Quick utility icons on mobile, single clean Add App CTA on desktop */}
          <div className="flex items-center gap-1 md:gap-2 shrink-0">
            <button
              type="button"
              onClick={onSync}
              aria-label="Sync app list"
              title="Sync app list"
              className="md:hidden flex h-10 w-10 items-center justify-center rounded-full text-[#3D424B] dark:text-[#C8CDD6] hover:bg-black/[0.06] dark:hover:bg-white/[0.08] active:scale-95 transition"
            >
              <RefreshCw className={`h-[19px] w-[19px] ${syncing ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onCleanCache}
              aria-label="Clean memory cache"
              title="Clean cache"
              className="md:hidden flex h-10 w-10 items-center justify-center rounded-full text-[#3D424B] dark:text-[#C8CDD6] hover:bg-black/[0.06] dark:hover:bg-white/[0.08] active:scale-95 transition"
            >
              <BrushCleaning className="h-[19px] w-[19px]" />
            </button>
            <button
              type="button"
              onClick={onOpenAddApp}
              aria-label="Add App"
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#1FB863] hover:bg-[#19A357] active:scale-[0.97] w-10 md:w-auto md:px-4 text-[13.5px] font-semibold text-[#07180E] transition whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1FB863] dark:focus-visible:ring-offset-[#191A1D]"
            >
              <Plus className="h-5 w-5 md:h-4 md:w-4 stroke-[2.4] shrink-0" />
              <span className="hidden md:inline">Add App</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 lg:px-8 pt-2.5 md:pt-5 pb-24 md:pb-12">
        {!isOnline && (
          <div
            role="status"
            className="mb-4 rounded-2xl bg-[#FEF3C7] dark:bg-[#33260F] px-4 py-2.5 text-xs sm:text-[13px] text-[#92400E] dark:text-[#FCD34D]"
          >
            Offline — your app grid, Vault, and setup guide still work.
          </div>
        )}
        {children}
      </main>

      {/* Quiet desktop footer */}
      <footer className="hidden md:block py-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8 text-xs text-[#737882] dark:text-[#787F8C]">
          <span>NovaSpace · Huawei Nova Y70</span>
          <span>Zero ads · Fast local launcher</span>
        </div>
      </footer>

      {/* Mobile bottom bar with native Material 3 active indicator pill */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-black/[0.05] dark:border-white/[0.05] bg-[#F6F7F8]/92 dark:bg-[#17181B]/92 backdrop-blur-lg pb-safe"
      >
        <div className="grid grid-cols-5 h-[62px]">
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
                className="flex flex-col items-center justify-center gap-0.5 min-h-[44px] active:scale-95 transition-transform focus-visible:outline-none"
              >
                <span
                  className={`relative flex h-7 w-12 items-center justify-center rounded-full transition-colors duration-200 ${
                    active
                      ? 'bg-[#1FB863]/16 text-[#15803D] dark:text-[#34D37B]'
                      : 'text-[#646973] dark:text-[#8E95A2]'
                  }`}
                >
                  <Icon className="h-[19px] w-[19px]" />
                  {item.id === 'notifications' && unreadCount > 0 && !active && (
                    <span
                      aria-hidden="true"
                      className="absolute top-1 right-2.5 h-1.5 w-1.5 rounded-full bg-[#1FB863]"
                    />
                  )}
                </span>
                <span
                  className={`text-[10.5px] leading-none whitespace-nowrap transition-colors ${
                    active
                      ? 'font-semibold text-[#141618] dark:text-[#F2F3F5]'
                      : 'font-medium text-[#646973] dark:text-[#8E95A2]'
                  }`}
                >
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
