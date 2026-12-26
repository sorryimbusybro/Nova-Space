import React, { useEffect, useRef } from 'react';
import {
  BrushCleaning,
  ChevronRight,
  Copy,
  MoreVertical,
  RefreshCw,
  Search,
  ShieldCheck,
  Store,
  X,
} from 'lucide-react';
import type { AppCategory, AppEntry, SortMode } from '../types/space';
import { getCoreSetupStatus, getNativeBridge } from '../utils/nativeBridge';
import { filterAndSortApps, getAppLaunchHref, isAndroidUserAgent } from '../utils/spaceLogic';
import { BrandAppIcon } from './BrandAppIcon';

interface AppsLauncherViewProps {
  apps: AppEntry[];
  categoryFilter: 'all' | 'pinned' | 'cloned' | AppCategory;
  onCategoryChange: (cat: 'all' | 'pinned' | 'cloned' | AppCategory) => void;
  spaceFilter: 'all' | 'personal' | 'work';
  onSpaceChange: (space: 'all' | 'personal' | 'work') => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  sortMode: SortMode;
  onSortChange: (mode: SortMode) => void;
  onLaunchApp: (app: AppEntry) => void;
  onManageApp: (app: AppEntry) => void;
  onOpenClone: (app?: AppEntry) => void;
  onOpenStore: () => void;
  onOpenAddApp: () => void;
  onOpenSetup: () => void;
  completedStepIds: string[];
  onSync: () => void;
  onCleanCache: () => void;
  syncing: boolean;
}

const CATEGORIES: { id: 'all' | 'pinned' | 'cloned' | AppCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'google', label: 'Google' },
  { id: 'social', label: 'Social' },
  { id: 'productivity', label: 'Work' },
  { id: 'media', label: 'Media' },
  { id: 'cloned', label: 'Cloned' },
];

export const AppsLauncherView: React.FC<AppsLauncherViewProps> = ({
  apps,
  categoryFilter,
  onCategoryChange,
  spaceFilter,
  onSpaceChange,
  searchQuery,
  onSearchChange,
  sortMode,
  onLaunchApp,
  onManageApp,
  onOpenClone,
  onOpenStore,
  onOpenAddApp,
  onOpenSetup,
  completedStepIds,
  onSync,
  onCleanCache,
  syncing,
}) => {
  const searchRef = useRef<HTMLInputElement>(null);
  const onAndroid = isAndroidUserAgent();
  const setupStatus = getCoreSetupStatus(completedStepIds);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inField =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (!inField && e.key === '/') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const visibleApps = filterAndSortApps(apps, {
    category: categoryFilter,
    space: spaceFilter,
    query: searchQuery,
    sortMode,
    includePrivate: false,
  });

  const hasActiveFilters =
    categoryFilter !== 'all' || spaceFilter !== 'all' || searchQuery.trim().length > 0;

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Clean single-surface search bar + subtle desktop utility icons */}
      <div className="flex items-center gap-2.5">
        <div className="relative flex-1">
          <label htmlFor="app-search" className="sr-only">
            Search apps
          </label>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-[#737882] dark:text-[#8E95A2]"
          />
          <input
            ref={searchRef}
            id="app-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search apps"
            className="h-11 sm:h-12 w-full rounded-full bg-white dark:bg-[#24262B] pl-11 pr-10 text-[14.5px] text-[#141618] dark:text-[#F2F3F5] placeholder:text-[#737882] dark:placeholder:text-[#8E95A2] shadow-[0_1px_2px_rgba(17,20,24,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] focus:outline-none focus:ring-2 focus:ring-[#1FB863]/45 transition"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full text-[#646973] dark:text-[#8E95A2] hover:bg-black/[0.06] dark:hover:bg-white/[0.08]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Desktop quick actions */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onOpenClone()}
            aria-label="Clone app"
            title="Clone app"
            className="inline-flex h-11 items-center gap-1.5 rounded-full bg-white dark:bg-[#24262B] px-4 text-[13px] font-medium text-[#141618] dark:text-[#ECEEF1] shadow-[0_1px_2px_rgba(17,20,24,0.04)] hover:bg-[#ECEEF1] dark:hover:bg-[#2E3137] active:scale-[0.98] transition"
          >
            <Copy className="h-3.5 w-3.5 text-[#1FB863]" />
            <span>Clone</span>
          </button>
          <button
            type="button"
            onClick={onSync}
            aria-label="Refresh app list"
            title="Refresh"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white dark:bg-[#24262B] text-[#3D424B] dark:text-[#C8CDD6] shadow-[0_1px_2px_rgba(17,20,24,0.04)] hover:bg-[#ECEEF1] dark:hover:bg-[#2E3137] active:scale-95 transition"
          >
            <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={onCleanCache}
            aria-label="Clean memory cache"
            title="Clean cache"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white dark:bg-[#24262B] text-[#3D424B] dark:text-[#C8CDD6] shadow-[0_1px_2px_rgba(17,20,24,0.04)] hover:bg-[#ECEEF1] dark:hover:bg-[#2E3137] active:scale-95 transition"
          >
            <BrushCleaning className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Calm native setup row (no harsh wireframe box) */}
      {!setupStatus.complete && (
        <button
          type="button"
          onClick={onOpenSetup}
          className="group flex w-full items-center justify-between gap-3 rounded-2xl bg-white dark:bg-[#24262B] hover:bg-[#FAFAFB] dark:hover:bg-[#2A2D33] px-4 py-3 text-left shadow-[0_1px_2px_rgba(17,20,24,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] active:scale-[0.99] transition"
        >
          <span className="flex items-center gap-3 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1FB863]/14 text-[#15803D] dark:text-[#34D37B]">
              <ShieldCheck className="h-[18px] w-[18px]" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-[13.5px] font-semibold text-[#141618] dark:text-[#F2F3F5] truncate">
                Setup microG &amp; Aurora
              </span>
              <span className="block text-[12px] text-[#646973] dark:text-[#8E95A2] tabular-nums">
                {setupStatus.done} of {setupStatus.total} complete
              </span>
            </span>
          </span>
          <ChevronRight
            className="h-4.5 w-4.5 shrink-0 text-[#8E95A2] transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </button>
      )}

      {/* Heading + refined tactile category chips */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between gap-3">
          <h1 className="font-display text-[24px] sm:text-[26px] font-semibold tracking-tight text-[#141618] dark:text-[#F2F3F5]">
            Installed Apps
          </h1>
          <button
            type="button"
            onClick={() => onOpenClone()}
            className="md:hidden inline-flex h-9 items-center gap-1.5 rounded-full bg-white dark:bg-[#24262B] px-3.5 text-[12.5px] font-medium text-[#141618] dark:text-[#ECEEF1] shadow-[0_1px_2px_rgba(17,20,24,0.04)] active:scale-95 transition"
          >
            <Copy className="h-3.5 w-3.5 text-[#1FB863]" />
            <span>Clone</span>
          </button>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 py-0.5">
            {CATEGORIES.map((cat) => {
              const active = categoryFilter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onCategoryChange(cat.id)}
                  aria-pressed={active}
                  className={`h-9 rounded-full px-4 text-[13px] font-medium whitespace-nowrap shrink-0 transition active:scale-[0.96] ${
                    active
                      ? 'bg-[#141618] text-white dark:bg-[#F2F3F5] dark:text-[#141618] shadow-[0_2px_6px_rgba(0,0,0,0.12)]'
                      : 'bg-white/85 dark:bg-[#24262B] text-[#525761] dark:text-[#A4ABB7] hover:bg-white dark:hover:bg-[#2C2F35] hover:text-[#141618] dark:hover:text-[#F2F3F5]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {(spaceFilter !== 'all' || apps.some((a) => a.isClone)) && (
            <div
              role="group"
              aria-label="Space filter"
              className="inline-flex items-center rounded-full bg-[#E5E7EB] dark:bg-[#24262B] p-1 shrink-0"
            >
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'personal', label: 'Personal' },
                  { id: 'work', label: 'Work' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSpaceChange(opt.id)}
                  aria-pressed={spaceFilter === opt.id}
                  className={`h-7 rounded-full px-3 text-[12px] font-medium transition ${
                    spaceFilter === opt.id
                      ? 'bg-white dark:bg-[#353840] text-[#141618] dark:text-white shadow-sm'
                      : 'text-[#525761] dark:text-[#8E95A2]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* App Grid — direct <a> links for instant launch */}
      {visibleApps.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-[#24262B] px-6 py-12 text-center space-y-4 shadow-[0_1px_2px_rgba(17,20,24,0.04)]">
          <p className="text-sm text-[#646973] dark:text-[#8E95A2]">
            No apps match that filter.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  onCategoryChange('all');
                  onSpaceChange('all');
                  onSearchChange('');
                }}
                className="h-10 rounded-full bg-[#ECEEF1] dark:bg-[#30333A] px-5 text-[13px] font-medium text-[#141618] dark:text-white"
              >
                Show all
              </button>
            )}
            <button
              type="button"
              onClick={onOpenStore}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#1FB863] hover:bg-[#19A357] px-5 text-[13px] font-semibold text-[#07180E]"
            >
              <Store className="h-3.5 w-3.5" />
              <span>Browse Store</span>
            </button>
            <button
              type="button"
              onClick={onOpenAddApp}
              className="h-10 rounded-full bg-[#ECEEF1] dark:bg-[#30333A] px-5 text-[13px] font-medium text-[#141618] dark:text-white"
            >
              Add custom
            </button>
          </div>
        </div>
      ) : (
        <div
          data-testid="apps-grid"
          className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-x-3 sm:gap-x-4 gap-y-6 sm:gap-y-7 pt-1"
        >
          {visibleApps.map((app) => {
            const href = getAppLaunchHref(app.url, app.androidPackage, onAndroid);
            const isIntent = href.startsWith('intent://');
            return (
              <div key={app.id} className="group relative flex flex-col items-center">
                <a
                  href={href}
                  target={isIntent ? undefined : '_blank'}
                  rel={isIntent ? undefined : 'noopener noreferrer'}
                  onClick={(e) => {
                    const bridge = getNativeBridge();
                    if (app.androidPackage && bridge?.launchPackage) {
                      e.preventDefault();
                      Promise.resolve(bridge.launchPackage(app.androidPackage)).catch(() => {});
                    }
                    onLaunchApp(app);
                  }}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    onManageApp(app);
                  }}
                  aria-label={`Open ${app.name}`}
                  className="flex flex-col items-center gap-2.5 w-full rounded-2xl p-1 transition-transform duration-150 active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1FB863]"
                >
                  <span className="nova-squircle relative flex h-[76px] w-[76px] sm:h-[84px] sm:w-[84px] items-center justify-center rounded-[24px] transition-all duration-150">
                    <BrandAppIcon
                      iconKey={app.iconKey}
                      monogram={app.monogram}
                      accentHex={app.accentHex}
                      name={app.name}
                      size="md"
                    />
                    {app.isClone && (
                      <span
                        title="Cloned app"
                        className="absolute -bottom-1 -right-1 flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-[#1FB863] px-1 text-[10px] font-bold text-[#07180E] ring-2 ring-[#F2F3F5] dark:ring-[#191A1D]"
                      >
                        II
                      </span>
                    )}
                  </span>

                  <span className="text-[12.5px] sm:text-[13px] font-medium leading-tight text-center text-[#1C1E22] dark:text-[#E5E8EC] line-clamp-2 max-w-[100px]">
                    {app.name}
                  </span>
                </a>

                {/* Subtle manage trigger */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onManageApp(app);
                  }}
                  aria-label={`Manage ${app.name}`}
                  title={`Manage ${app.name}`}
                  className="absolute top-0 right-0 sm:right-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-transparent md:bg-white/95 md:dark:bg-[#32353D] text-[#737882]/70 dark:text-[#8E95A2]/75 md:text-[#525761] md:dark:text-[#D4D8DF] opacity-75 md:opacity-0 md:group-hover:opacity-100 focus:opacity-100 md:shadow-sm transition-opacity"
                >
                  <MoreVertical className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
