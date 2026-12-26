import React, { useState } from 'react';
import { ArrowUpRight, Check, Download, Plus, RotateCcw, Search, X } from 'lucide-react';
import {
  COMPARISON_ROWS,
  OFFICIAL_SOURCES,
  SETUP_STEPS,
  STORE_CATALOG,
  type StoreCatalogEntry,
} from '../data/seedData';
import type { AppEntry, OfficialSource, SetupStep } from '../types/space';
import {
  calculateChecklistProgress,
  getAppLaunchHref,
  isAndroidUserAgent,
} from '../utils/spaceLogic';
import { BrandAppIcon } from './BrandAppIcon';

interface GmsHubViewProps {
  installedApps: AppEntry[];
  completedStepIds: string[];
  onAddFromCatalog: (entry: StoreCatalogEntry) => void;
  onLaunchApp: (app: AppEntry) => void;
  onToggleStep: (stepId: string) => void;
  onResetSteps: () => void;
}

const BACKDROP_IMG = '/src/assets/images/nova_device_desk_1798290609925.jpg';

const CATALOG_CATEGORIES: { id: 'all' | StoreCatalogEntry['category']; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'social', label: 'Social' },
  { id: 'media', label: 'Media' },
  { id: 'google', label: 'Google' },
  { id: 'custom', label: 'Tools' },
];

export const GmsHubView: React.FC<GmsHubViewProps> = ({
  installedApps,
  completedStepIds,
  onAddFromCatalog,
  onLaunchApp,
  onToggleStep,
  onResetSteps,
}) => {
  const [storeQuery, setStoreQuery] = useState('');
  const [storeCat, setStoreCat] = useState<'all' | StoreCatalogEntry['category']>('all');
  const [phaseFilter, setPhaseFilter] = useState<'all' | SetupStep['phase']>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | OfficialSource['category']>('all');
  const [imgFailed, setImgFailed] = useState(false);

  const onAndroid = isAndroidUserAgent();
  const progress = calculateChecklistProgress(completedStepIds, SETUP_STEPS.length);

  const q = storeQuery.trim().toLowerCase();
  const visibleCatalog = STORE_CATALOG.filter((item) => {
    if (storeCat !== 'all' && item.category !== storeCat) return false;
    if (q && !`${item.name} ${item.description} ${item.category}`.toLowerCase().includes(q)) {
      return false;
    }
    return true;
  });

  const findInstalled = (entry: StoreCatalogEntry): AppEntry | undefined =>
    installedApps.find(
      (a) =>
        (a.androidPackage && a.androidPackage === entry.androidPackage) ||
        a.name.toLowerCase() === entry.name.toLowerCase(),
    );

  const filteredSteps =
    phaseFilter === 'all'
      ? SETUP_STEPS
      : SETUP_STEPS.filter((s) => s.phase === phaseFilter);

  const filteredSources =
    sourceFilter === 'all'
      ? OFFICIAL_SOURCES
      : OFFICIAL_SOURCES.filter((s) => s.category === sourceFilter);

  return (
    <div className="space-y-10">
      {/* Searchable App Store Catalog */}
      <section className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-2xl sm:text-[28px] font-semibold tracking-tight text-[#141618] dark:text-[#E8EAED]">
              App Store
            </h1>
            <p className="mt-0.5 text-sm text-[#5A606B] dark:text-[#9CA3AF]">
              Add apps straight to your home screen, or grab the official APK with zero ads.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <label htmlFor="store-search" className="sr-only">
              Search store apps
            </label>
            <input
              id="store-search"
              type="search"
              value={storeQuery}
              onChange={(e) => setStoreQuery(e.target.value)}
              placeholder="Search TikTok, Netflix..."
              className="h-10 w-full rounded-full bg-[#E8EAED] dark:bg-[#2A2C30] pl-4 pr-10 text-sm text-[#141618] dark:text-[#E8EAED] placeholder:text-[#6B7280] dark:placeholder:text-[#8B929E] focus:outline-none focus:ring-2 focus:ring-[#1FB863]/50"
            />
            {storeQuery ? (
              <button
                type="button"
                onClick={() => setStoreQuery('')}
                aria-label="Clear store search"
                className="absolute right-2 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full text-[#6B7280] dark:text-[#9CA3AF]"
              >
                <X className="h-4 w-4" />
              </button>
            ) : (
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280] dark:text-[#8B929E]"
              />
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {CATALOG_CATEGORIES.map((cat) => {
            const active = storeCat === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setStoreCat(cat.id)}
                aria-pressed={active}
                className={`h-8 rounded-full px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#1FB863] text-[#0B1610]'
                    : 'text-[#5A606B] dark:text-[#9CA3AF] hover:bg-black/[0.06] dark:hover:bg-white/[0.06]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {visibleCatalog.length === 0 ? (
          <div className="rounded-2xl bg-[#E8EAED]/60 dark:bg-[#26282C] px-6 py-10 text-center text-sm text-[#5A606B] dark:text-[#9CA3AF]">
            No apps found for &ldquo;{storeQuery}&rdquo;.
          </div>
        ) : (
          <div
            data-testid="store-grid"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5"
          >
            {visibleCatalog.map((entry) => {
              const existing = findInstalled(entry);
              const launchHref = getAppLaunchHref(entry.url, entry.androidPackage, onAndroid);
              const isIntent = launchHref.startsWith('intent://');
              return (
                <article
                  key={entry.id}
                  className="flex flex-col justify-between rounded-2xl border border-black/[0.06] dark:border-white/[0.06] bg-white dark:bg-[#282A2E] p-4 gap-3.5"
                >
                  <div className="flex items-start gap-3.5">
                    <span className="shrink-0">
                      <BrandAppIcon
                        iconKey={entry.iconKey}
                        monogram={entry.name.slice(0, 2).toUpperCase()}
                        accentHex={entry.accentHex}
                        name={entry.name}
                        size="sm"
                      />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h2 className="font-display text-[15px] font-semibold text-[#141618] dark:text-[#E8EAED] truncate">
                        {entry.name}
                      </h2>
                      <p className="mt-0.5 text-xs text-[#5A606B] dark:text-[#9CA3AF] leading-relaxed">
                        {entry.description}
                      </p>
                    </div>
                  </div>

                  <p className="text-[11.5px] leading-relaxed text-[#6B7280] dark:text-[#9CA3AF] bg-[#F4F5F6] dark:bg-[#1F2023] rounded-xl px-3 py-2">
                    {entry.pushNote}
                  </p>

                  <div className="flex items-center gap-2 pt-0.5">
                    {existing ? (
                      <>
                        <span className="inline-flex h-9 items-center gap-1 rounded-xl bg-[#1FB863]/15 px-3 text-xs font-medium text-[#15803D] dark:text-[#4ADE80]">
                          <Check className="h-3.5 w-3.5" />
                          <span>On home</span>
                        </span>
                        <a
                          href={launchHref}
                          target={isIntent ? undefined : '_blank'}
                          rel={isIntent ? undefined : 'noopener noreferrer'}
                          onClick={() => onLaunchApp(existing)}
                          className="inline-flex h-9 flex-1 items-center justify-center rounded-xl bg-[#1FB863] hover:bg-[#19A357] px-3 text-xs font-semibold text-[#0B1610] transition-colors"
                        >
                          Open
                        </a>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onAddFromCatalog(entry)}
                        className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#1FB863] hover:bg-[#19A357] px-3 text-xs font-semibold text-[#0B1610] transition-colors"
                      >
                        <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
                        <span>Add to home</span>
                      </button>
                    )}

                    <a
                      href={entry.apkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={entry.apkLabel}
                      className="inline-flex h-9 items-center gap-1 rounded-xl border border-black/[0.1] dark:border-white/[0.1] px-3 text-xs font-medium text-[#141618] dark:text-[#E8EAED] hover:border-[#1FB863] transition-colors shrink-0"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>APK</span>
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Huawei EMUI 12 Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-[#15181D] min-h-[190px] sm:min-h-[210px] flex items-end">
        {!imgFailed && (
          <img
            src={BACKDROP_IMG}
            alt="Huawei phone on a desk"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 h-full w-full object-cover object-[70%_45%] opacity-80"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0D0F12]/95 via-[#0D0F12]/80 to-[#0D0F12]/30"
        />
        <div className="relative z-10 w-full p-6 sm:p-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl space-y-1.5">
            <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-white">
              Native Google apps without GBox ads
            </h2>
            <p className="text-sm text-[#D1D6DF] leading-relaxed">
              Follow these steps on your Huawei Nova Y70 (EMUI 12) to install open-source microG and Aurora Store so real Android apps launch fast with working push alerts.
            </p>
          </div>
          <div className="shrink-0 sm:text-right">
            <div className="font-mono text-2xl sm:text-3xl font-semibold text-white tabular-nums">
              {progress.completed}/{progress.total}
            </div>
            <div className="text-xs text-[#C5CBD6] tabular-nums">
              {progress.percent}% done
            </div>
          </div>
        </div>
      </section>

      {/* EMUI 12 Setup Checklist */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-black/[0.08] dark:border-white/[0.08] pb-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#141618] dark:text-[#E8EAED]">
              EMUI 12 setup checklist
            </h2>
            <p className="text-xs sm:text-sm text-[#5A606B] dark:text-[#9CA3AF]">
              Progress saves automatically on your device.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Filter setup phase"
              className="inline-flex rounded-lg bg-[#E8EAED] dark:bg-[#2A2C30] p-1"
            >
              {(['all', 'Install', 'Notifications', 'Tuning'] as const).map((phase) => (
                <button
                  key={phase}
                  type="button"
                  onClick={() => setPhaseFilter(phase)}
                  aria-pressed={phaseFilter === phase}
                  className={`h-8 rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                    phaseFilter === phase
                      ? 'bg-white dark:bg-[#1F2023] text-[#141618] dark:text-white shadow-sm'
                      : 'text-[#5A606B] dark:text-[#9CA3AF]'
                  }`}
                >
                  {phase === 'all' ? 'All' : phase}
                </button>
              ))}
            </div>

            {completedStepIds.length > 0 && (
              <button
                type="button"
                onClick={onResetSteps}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-black/[0.08] dark:border-white/[0.08] px-3 text-xs font-medium text-[#5A606B] dark:text-[#9CA3AF]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        <div
          className="h-1.5 w-full overflow-hidden rounded-full bg-[#E8EAED] dark:bg-[#2A2C30]"
          role="progressbar"
          aria-valuenow={progress.percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Setup checklist progress"
        >
          <div
            className="h-full bg-[#1FB863] transition-all duration-300"
            style={{ width: `${progress.percent}%` }}
          />
        </div>

        <ol className="divide-y divide-black/[0.06] dark:divide-white/[0.06] rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#282A2E]">
          {filteredSteps.map((step) => {
            const done = completedStepIds.includes(step.id);
            return (
              <li key={step.id} className="p-4 sm:p-5">
                <div className="flex items-start gap-3.5">
                  <button
                    type="button"
                    onClick={() => onToggleStep(step.id)}
                    aria-pressed={done}
                    aria-label={`${done ? 'Mark incomplete' : 'Mark complete'}: ${step.title}`}
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1FB863] ${
                      done
                        ? 'border-[#1FB863] bg-[#1FB863] text-[#0B1610]'
                        : 'border-[#CBD2DD] dark:border-white/25 bg-transparent hover:border-[#1FB863]'
                    }`}
                  >
                    {done && <Check className="h-3.5 w-3.5" />}
                  </button>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3
                        className={`font-display text-[15px] font-semibold ${
                          done
                            ? 'text-[#6B7280] dark:text-[#7E8796] line-through'
                            : 'text-[#141618] dark:text-[#E8EAED]'
                        }`}
                      >
                        {String(step.order).padStart(2, '0')}. {step.title}
                      </h3>
                      <span className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                        {step.phase}
                      </span>
                    </div>

                    <p className="text-sm leading-relaxed text-[#5A606B] dark:text-[#9CA3AF]">
                      {step.summary}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <code className="font-mono text-xs text-[#141618] dark:text-[#D1D6DF] bg-[#F4F5F6] dark:bg-[#1F2023] rounded px-2 py-1">
                        {step.menuPath}
                      </code>
                      {step.sourceUrl && step.sourceLabel && (
                        <a
                          href={step.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#1FB863] hover:underline whitespace-nowrap"
                        >
                          <span>{step.sourceLabel}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Comparison Matrix */}
      <section className="space-y-4">
        <div className="space-y-0.5">
          <h2 className="font-display text-xl font-semibold text-[#141618] dark:text-[#E8EAED]">
            How options compare on Nova Y70
          </h2>
          <p className="text-xs sm:text-sm text-[#5A606B] dark:text-[#9CA3AF]">
            Ads, battery usage, and push notification reliability side by side.
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#282A2E]">
          <table className="w-full min-w-[660px] text-left text-sm">
            <thead>
              <tr className="border-b border-black/[0.08] dark:border-white/[0.08] text-xs font-medium text-[#5A606B] dark:text-[#9CA3AF]">
                <th className="px-4 py-3.5 w-[22%]">Feature</th>
                <th className="px-4 py-3.5 text-[#1FB863] w-[20%]">NovaSpace</th>
                <th className="px-4 py-3.5 text-[#141618] dark:text-[#E8EAED] w-[20%]">microG + Aurora</th>
                <th className="px-4 py-3.5 w-[19%]">GBox</th>
                <th className="px-4 py-3.5 w-[19%]">GSpace</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.criterion}>
                  <td className="px-4 py-3.5 font-medium text-[#141618] dark:text-[#E8EAED]">
                    {row.criterion}
                  </td>
                  <td className="px-4 py-3.5 text-[#141618] dark:text-[#E8EAED]">
                    {row.novaspace}
                  </td>
                  <td className="px-4 py-3.5 text-[#141618] dark:text-[#E8EAED]">
                    {row.microgAurora}
                  </td>
                  <td className="px-4 py-3.5 text-[#5A606B] dark:text-[#9CA3AF]">
                    {row.gbox}
                  </td>
                  <td className="px-4 py-3.5 text-[#5A606B] dark:text-[#9CA3AF]">
                    {row.gspace}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Official Safe Sources Directory */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-black/[0.08] dark:border-white/[0.08] pb-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#141618] dark:text-[#E8EAED]">
              Official download sources
            </h2>
            <p className="text-xs sm:text-sm text-[#5A606B] dark:text-[#9CA3AF]">
              Only download APKs directly from official maintainers.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['all', 'Core GMS', 'App Store', 'Open Client', 'Virtual Space'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSourceFilter(cat)}
                aria-pressed={sourceFilter === cat}
                className={`h-8 rounded-full px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                  sourceFilter === cat
                    ? 'bg-[#141618] text-white dark:bg-[#E8EAED] dark:text-[#141618]'
                    : 'text-[#5A606B] dark:text-[#9CA3AF] hover:bg-black/[0.05] dark:hover:bg-white/[0.06]'
                }`}
              >
                {cat === 'all' ? 'All' : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredSources.map((src) => (
            <article
              key={src.id}
              className="flex flex-col justify-between rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#282A2E] p-5"
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-semibold text-[#141618] dark:text-[#E8EAED]">
                      {src.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                      {src.category} · {src.license} · {src.adPolicy}
                    </p>
                  </div>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${src.name} official site`}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-black/[0.08] dark:border-white/[0.1] text-[#141618] dark:text-white hover:border-[#1FB863] hover:text-[#1FB863] transition-colors"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>
                <p className="text-sm leading-relaxed text-[#5A606B] dark:text-[#9CA3AF]">
                  {src.summary}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-black/[0.06] dark:border-white/[0.06] text-xs text-[#6B7280] dark:text-[#9CA3AF] flex flex-wrap items-center justify-between gap-2">
                <span>Best for: {src.recommendedFor}</span>
                <span className="font-medium text-[#141618] dark:text-[#E8EAED]">{src.novaStatus}</span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
