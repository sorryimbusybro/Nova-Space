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
    <div className="space-y-9">
      {/* Searchable App Store Catalog */}
      <section className="space-y-5">
        <div className="flex flex-col gap-3.5 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <h1 className="font-display text-[24px] sm:text-[28px] font-semibold tracking-tight text-[#141618] dark:text-[#F2F3F5]">
              App Store
            </h1>
            <p className="text-[13.5px] sm:text-sm text-[#646973] dark:text-[#8E95A2]">
              Add apps straight to your home screen, or grab the official APK with zero ads.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <label htmlFor="store-search" className="sr-only">
              Search store apps
            </label>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737882] dark:text-[#8E95A2]"
            />
            <input
              id="store-search"
              type="search"
              value={storeQuery}
              onChange={(e) => setStoreQuery(e.target.value)}
              placeholder="Search TikTok, Netflix..."
              className="h-10.5 w-full rounded-full bg-white dark:bg-[#24262B] pl-10 pr-9 text-sm text-[#141618] dark:text-[#F2F3F5] placeholder:text-[#737882] dark:placeholder:text-[#8E95A2] shadow-[0_1px_2px_rgba(17,20,24,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] focus:outline-none focus:ring-2 focus:ring-[#1FB863]/45"
            />
            {storeQuery && (
              <button
                type="button"
                onClick={() => setStoreQuery('')}
                aria-label="Clear store search"
                className="absolute right-2 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full text-[#646973] dark:text-[#8E95A2] hover:bg-black/[0.06] dark:hover:bg-white/[0.08]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 py-0.5">
          {CATALOG_CATEGORIES.map((cat) => {
            const active = storeCat === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setStoreCat(cat.id)}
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

        {visibleCatalog.length === 0 ? (
          <div className="rounded-3xl bg-white dark:bg-[#24262B] px-6 py-10 text-center text-sm text-[#646973] dark:text-[#8E95A2]">
            No apps found for &ldquo;{storeQuery}&rdquo;.
          </div>
        ) : (
          <div
            data-testid="store-grid"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {visibleCatalog.map((entry) => {
              const existing = findInstalled(entry);
              const launchHref = getAppLaunchHref(entry.url, entry.androidPackage, onAndroid);
              const isIntent = launchHref.startsWith('intent://');
              return (
                <article
                  key={entry.id}
                  className="flex flex-col justify-between rounded-[22px] bg-white dark:bg-[#24262B] p-4.5 gap-3.5 shadow-[0_1px_2px_rgba(17,20,24,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
                >
                  <div className="space-y-2.5">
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
                      <div className="min-w-0 flex-1 pt-0.5">
                        <h2 className="font-display text-[15.5px] font-semibold text-[#141618] dark:text-[#F2F3F5] truncate leading-tight">
                          {entry.name}
                        </h2>
                        <p className="mt-0.5 text-[12.5px] text-[#646973] dark:text-[#98A0AD] leading-snug">
                          {entry.description}
                        </p>
                      </div>
                    </div>

                    <p className="text-[12px] leading-relaxed text-[#6E7480] dark:text-[#8E95A2] pl-0.5">
                      {entry.pushNote}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-1 border-t border-black/[0.05] dark:border-white/[0.05]">
                    {existing ? (
                      <>
                        <span className="inline-flex h-9 items-center gap-1 text-[12px] font-medium text-[#15803D] dark:text-[#4ADE80] pl-1 pr-2">
                          <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                          <span>On home</span>
                        </span>
                        <a
                          href={launchHref}
                          target={isIntent ? undefined : '_blank'}
                          rel={isIntent ? undefined : 'noopener noreferrer'}
                          onClick={() => onLaunchApp(existing)}
                          className="inline-flex h-9 flex-1 items-center justify-center rounded-full bg-[#1FB863] hover:bg-[#19A357] px-4 text-[12.5px] font-semibold text-[#07180E] active:scale-[0.97] transition"
                        >
                          Open
                        </a>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onAddFromCatalog(entry)}
                        className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-[#1FB863] hover:bg-[#19A357] px-4 text-[12.5px] font-semibold text-[#07180E] active:scale-[0.97] transition"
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
                      className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#F2F3F5] dark:bg-[#2F3239] hover:bg-[#E5E7EB] dark:hover:bg-[#383C44] px-3.5 text-[12.5px] font-medium text-[#141618] dark:text-[#ECEEF1] transition shrink-0"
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
      <section className="relative overflow-hidden rounded-3xl bg-[#15181D] min-h-[188px] sm:min-h-[208px] flex items-end shadow-[0_6px_24px_rgba(0,0,0,0.14)]">
        {!imgFailed && (
          <img
            src={BACKDROP_IMG}
            alt="Huawei phone on a desk"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 h-full w-full object-cover object-[70%_45%] opacity-75"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0E1014]/95 via-[#0E1014]/78 to-[#0E1014]/25"
        />
        <div className="relative z-10 w-full p-6 sm:p-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl space-y-1.5">
            <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-white">
              Real Google apps without GBox ads
            </h2>
            <p className="text-[13.5px] sm:text-sm text-[#D1D6DF] leading-relaxed">
              Install open-source microG and Aurora Store once on your Nova Y70 so Android apps launch fast with working push alerts.
            </p>
          </div>
          <div className="shrink-0 sm:text-right">
            <div className="font-display text-2xl sm:text-3xl font-semibold text-white tabular-nums">
              {progress.completed}/{progress.total}
            </div>
            <div className="text-xs text-[#C5CBD6] tabular-nums">
              {progress.percent}% complete
            </div>
          </div>
        </div>
      </section>

      {/* EMUI 12 Setup Checklist */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#141618] dark:text-[#F2F3F5]">
              EMUI 12 setup checklist
            </h2>
            <p className="text-[13px] text-[#646973] dark:text-[#8E95A2]">
              Progress saves automatically on your device.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Filter setup phase"
              className="inline-flex rounded-full bg-[#E5E7EB] dark:bg-[#24262B] p-1"
            >
              {(['all', 'Install', 'Notifications', 'Tuning'] as const).map((phase) => (
                <button
                  key={phase}
                  type="button"
                  onClick={() => setPhaseFilter(phase)}
                  aria-pressed={phaseFilter === phase}
                  className={`h-8 rounded-full px-3 text-xs font-medium transition whitespace-nowrap ${
                    phaseFilter === phase
                      ? 'bg-white dark:bg-[#353840] text-[#141618] dark:text-white shadow-sm'
                      : 'text-[#525761] dark:text-[#8E95A2]'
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
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white dark:bg-[#24262B] px-3.5 text-xs font-medium text-[#646973] dark:text-[#8E95A2] hover:text-[#141618] dark:hover:text-white transition"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        <div
          className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5E7EB] dark:bg-[#2A2D33]"
          role="progressbar"
          aria-valuenow={progress.percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Setup checklist progress"
        >
          <div
            className="h-full rounded-full bg-[#1FB863] transition-all duration-300"
            style={{ width: `${progress.percent}%` }}
          />
        </div>

        <ol className="divide-y divide-black/[0.05] dark:divide-white/[0.06] rounded-3xl bg-white dark:bg-[#24262B] shadow-[0_1px_2px_rgba(17,20,24,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] overflow-hidden">
          {filteredSteps.map((step) => {
            const done = completedStepIds.includes(step.id);
            const readablePath = step.menuPath.replace(/>/g, '›');
            return (
              <li key={step.id} className="px-4.5 py-4 sm:px-5 sm:py-4.5">
                <div className="flex items-start gap-3.5">
                  <button
                    type="button"
                    onClick={() => onToggleStep(step.id)}
                    aria-pressed={done}
                    aria-label={`${done ? 'Mark incomplete' : 'Mark complete'}: ${step.title}`}
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1FB863] ${
                      done
                        ? 'border-[#1FB863] bg-[#1FB863] text-[#07180E]'
                        : 'border-[#CBD0D8] dark:border-white/25 bg-transparent hover:border-[#1FB863]'
                    }`}
                  >
                    {done && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                  </button>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3
                        className={`font-display text-[15px] font-semibold ${
                          done
                            ? 'text-[#737882] dark:text-[#787F8C] line-through'
                            : 'text-[#141618] dark:text-[#F2F3F5]'
                        }`}
                      >
                        {step.title}
                      </h3>
                      <span className="text-[11.5px] text-[#737882] dark:text-[#8E95A2]">
                        {step.phase}
                      </span>
                    </div>

                    <p className="text-[13px] leading-relaxed text-[#646973] dark:text-[#98A0AD]">
                      {step.summary}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="text-[12px] text-[#525761] dark:text-[#C5CBD6]">
                        {readablePath}
                      </span>
                      {step.sourceUrl && step.sourceLabel && (
                        <a
                          href={step.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-0.5 text-[12px] font-semibold text-[#15803D] dark:text-[#34D37B] hover:underline whitespace-nowrap"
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
          <h2 className="font-display text-xl font-semibold text-[#141618] dark:text-[#F2F3F5]">
            How options compare
          </h2>
          <p className="text-[13px] text-[#646973] dark:text-[#8E95A2]">
            Ads, battery usage, and push notification reliability on Nova Y70.
          </p>
        </div>

        <div className="overflow-x-auto rounded-3xl bg-white dark:bg-[#24262B] shadow-[0_1px_2px_rgba(17,20,24,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
          <table className="w-full min-w-[640px] text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-black/[0.06] dark:border-white/[0.06] text-xs font-medium text-[#646973] dark:text-[#8E95A2]">
                <th className="px-5 py-4 w-[22%]">Feature</th>
                <th className="px-4 py-4 text-[#15803D] dark:text-[#34D37B] w-[20%]">NovaSpace</th>
                <th className="px-4 py-4 text-[#141618] dark:text-[#F2F3F5] w-[20%]">microG + Aurora</th>
                <th className="px-4 py-4 w-[19%]">GBox</th>
                <th className="px-4 py-4 w-[19%]">GSpace</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.05] dark:divide-white/[0.05]">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.criterion}>
                  <td className="px-5 py-3.5 font-medium text-[#141618] dark:text-[#F2F3F5]">
                    {row.criterion}
                  </td>
                  <td className="px-4 py-3.5 text-[#141618] dark:text-[#ECEEF1]">
                    {row.novaspace}
                  </td>
                  <td className="px-4 py-3.5 text-[#141618] dark:text-[#ECEEF1]">
                    {row.microgAurora}
                  </td>
                  <td className="px-4 py-3.5 text-[#646973] dark:text-[#8E95A2]">
                    {row.gbox}
                  </td>
                  <td className="px-4 py-3.5 text-[#646973] dark:text-[#8E95A2]">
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
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#141618] dark:text-[#F2F3F5]">
              Official download sources
            </h2>
            <p className="text-[13px] text-[#646973] dark:text-[#8E95A2]">
              Always grab APKs straight from their original developers.
            </p>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 py-0.5">
            {(['all', 'Core GMS', 'App Store', 'Open Client', 'Virtual Space'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSourceFilter(cat)}
                aria-pressed={sourceFilter === cat}
                className={`h-8.5 rounded-full px-3.5 text-[12.5px] font-medium whitespace-nowrap shrink-0 transition ${
                  sourceFilter === cat
                    ? 'bg-[#141618] text-white dark:bg-[#F2F3F5] dark:text-[#141618]'
                    : 'bg-white/85 dark:bg-[#24262B] text-[#525761] dark:text-[#A4ABB7] hover:bg-white dark:hover:bg-[#2C2F35]'
                }`}
              >
                {cat === 'all' ? 'All' : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredSources.map((src) => (
            <article
              key={src.id}
              className="flex flex-col justify-between rounded-[22px] bg-white dark:bg-[#24262B] p-5 shadow-[0_1px_2px_rgba(17,20,24,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-[15.5px] font-semibold text-[#141618] dark:text-[#F2F3F5]">
                      {src.name}
                    </h3>
                    <p className="mt-0.5 text-[12px] text-[#737882] dark:text-[#8E95A2]">
                      {src.category} · {src.license} · {src.adPolicy}
                    </p>
                  </div>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${src.name} official site`}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F2F3F5] dark:bg-[#2F3239] text-[#141618] dark:text-[#ECEEF1] hover:bg-[#1FB863] hover:text-[#07180E] transition-colors"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>
                <p className="text-[13.5px] leading-relaxed text-[#646973] dark:text-[#98A0AD]">
                  {src.summary}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-black/[0.05] dark:border-white/[0.05] text-[12px] text-[#737882] dark:text-[#8E95A2] flex flex-wrap items-center justify-between gap-2">
                <span>Best for: {src.recommendedFor}</span>
                <span className="font-medium text-[#141618] dark:text-[#ECEEF1]">{src.novaStatus}</span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
