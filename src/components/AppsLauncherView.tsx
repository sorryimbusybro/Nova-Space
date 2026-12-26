import React, { useEffect, useRef } from 'react';
import { BrushCleaning, Copy, MoreVertical, RefreshCw, Search, ShieldCheck, Store, X } from 'lucide-react';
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
    <div className="space-y-5">
      {/* Rounded search bar */}
      <div className="flex items-center gap-2.5">
        <div className="relative flex-1">
          <label htmlFor="app-search" className="sr-only">
            Search apps
          </label>
          <input
            ref={searchRef}
            id="app-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search apps"
            className="h-11 sm:h-12 w-full rounded-full bg-[#E8EAED] dark:bg-[#2A2C30] pl-5 pr-12 text-sm text-[#141618] dark:text-[#F3F4F6] placeholder:text-[#6B7280] dark:placeholder:text-[#8B929E] focus:outline-none focus:ring-2 focus:ring-[#1FB863]/50 transition-colors"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#141618] dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute right-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[#6B7280] dark:text-[#8B929E]"
            />
          )}
        </div>

        {/* Desktop quick actions */}
        <div className="hidden md:flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onOpenClone()}
            aria-label="Clone app"
            title="Clone app"
            className="inline-flex h-11 items-center gap-1.5 rounded-full bg-[#E8EAED] dark:bg-[#2A2C30] px-4 text-xs font-medium text-[#141618] dark:text-[#E8EAED] hover:text-[#1FB863] transition-colors"
          >
            <Copy className="h-3.5 w-3.5" />
            <span>Clone</span>
          </button>
          <button
            type="button"
            onClick={onSync}
            aria-label="Refresh app list"
            title="Refresh"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E8EAED] dark:bg-[#2A2C30] text-[#3F444D] dark:text-[#D1D5DB] hover:text-[#1FB863] transition-colors"
          >
            <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={onCleanCache}
            aria-label="Clean memory cache"
            title="Clean cache"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E8EAED] dark:bg-[#2A2C30] text-[#3F444D] dark:text-[#D1D5DB] hover:text-[#1FB863] transition-colors"
          >
            <BrushCleaning className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Subtle required setup prompt until microG, Aurora & EMUI fix are checked off */}
      {!setupStatus.complete && (
        <button
          type="button"
          onClick={onOpenSetup}
          className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#1FB863]/25 bg-[#1FB863]/[0.08] hover:bg-[#1FB863]/[0.12] px-4 py-2.5 text-left transition-colors"
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <ShieldCheck className="h-4 w-4 text-[#1FB863] shrink-0" aria-hidden="true" />
            <span className="text-xs sm:text-[13px] text-[#141618] dark:text-[#E8EAED] truncate">
              <strong className="font-semibold">Setup microG &amp; Aurora</strong>
              <span className="text-[#5A606B] dark:text-[#9CA3AF] tabular-nums"> ({setupStatus.done}/{setupStatus.total})</span>
            </span>
          </span>
          <span className="text-xs font-semibold text-[#1FB863] shrink-0">Setup</span>
        </button>
      )}

      {/* Heading & Category Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center justify-between gap-3">
          <h1 className="font-display text-2xl sm:text-[26px] font-medium tracking-tight text-[#141618] dark:text-[#E8EAED]">
            Installed Apps
          </h1>
          <button
            type="button"
            onClick={() => onOpenClone()}
            className="md:hidden inline-flex h-8 items-center gap-1.5 rounded-full bg-[#E8EAED] dark:bg-[#2A2C30] px-3 text-xs font-medium text-[#141618] dark:text-[#E8EAED]"
          >
            <Copy className="h-3.5 w-3.5 text-[#1FB863]" />
            <span>Clone</span>
          </button>
        </div>

        <div className="flex items-center justify-between sm:justify-start gap-0.5 sm:gap-1.5 overflow-x-auto pb-0.5">
          {CATEGORIES.map((cat) => {
            const active = categoryFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onCategoryChange(cat.id)}
                aria-pressed={active}
                className={`h-8 rounded-full px-2.5 sm:px-3.5 text-[11.5px] sm:text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#1FB863] text-[#0B1610]'
                    : 'bg-transparent text-[#5A606B] dark:text-[#9CA3AF] hover:bg-black/[0.06] dark:hover:bg-white/[0.06] hover:text-[#141618] dark:hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Space filter appears when clones exist */}
      {(spaceFilter !== 'all' || apps.some((a) => a.isClone)) && (
        <div
          role="group"
          aria-label="Space filter"
          className="inline-flex items-center gap-1 rounded-full bg-[#E8EAED] dark:bg-[#2A2C30] p-1"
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
              className={`h-7 rounded-full px-3 text-xs font-medium transition-colors ${
                spaceFilter === opt.id
                  ? 'bg-white dark:bg-[#1F2023] text-[#141618] dark:text-white shadow-sm'
                  : 'text-[#5A606B] dark:text-[#9CA3AF]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}

      {/* App Grid — direct <a> links for 0ms instant launch */}
      {visibleApps.length === 0 ? (
        <div className="rounded-2xl bg-[#E8EAED]/60 dark:bg-[#26282C] px-6 py-12 text-center space-y-4">
          <p className="text-sm text-[#5A606B] dark:text-[#9CA3AF]">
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
                className="h-10 rounded-full bg-white dark:bg-[#32353B] px-5 text-xs font-medium text-[#141618] dark:text-white"
              >
                Show all
              </button>
            )}
            <button
              type="button"
              onClick={onOpenStore}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#1FB863] px-5 text-xs font-semibold text-[#0B1610]"
            >
              <Store className="h-3.5 w-3.5" />
              <span>Browse Store</span>
            </button>
            <button
              type="button"
              onClick={onOpenAddApp}
              className="h-10 rounded-full border border-black/[0.1] dark:border-white/[0.12] px-5 text-xs font-medium text-[#141618] dark:text-white"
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
                  className="flex flex-col items-center gap-2 w-full rounded-2xl p-1 transition-transform duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1FB863]"
                >
                  <span className="relative flex h-[76px] w-[76px] sm:h-[84px] sm:w-[84px] items-center justify-center rounded-[24px] bg-[#E8EAED] dark:bg-[#282A2E] border border-black/[0.04] dark:border-white/[0.04] shadow-sm transition-colors duration-150 group-hover:bg-[#DFE2E7] dark:group-hover:bg-[#303338]">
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
                        className="absolute -bottom-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#1FB863] px-1 text-[10px] font-bold text-[#0B1610] ring-2 ring-[#F4F5F6] dark:ring-[#1F2023]"
                      >
                        II
                      </span>
                    )}
                  </span>

                  <span className="text-[12.5px] sm:text-[13px] font-normal leading-snug text-center text-[#141618] dark:text-[#E8EAED] line-clamp-2 max-w-[104px]">
                    {app.name}
                  </span>
                </a>

                {/* Manage trigger: subtle icon on touch screens, soft pill on desktop hover */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onManageApp(app);
                  }}
                  aria-label={`Manage ${app.name}`}
                  title={`Manage ${app.name}`}
                  className="absolute top-0 right-0 sm:right-1.5 flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-full bg-transparent md:bg-white/90 md:dark:bg-[#35383F]/95 text-[#6B7280]/70 dark:text-[#8B929E]/75 md:text-[#5A606B] md:dark:text-[#D1D5DB] opacity-80 md:opacity-0 md:group-hover:opacity-100 focus:opacity-100 md:shadow-sm transition-opacity"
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
