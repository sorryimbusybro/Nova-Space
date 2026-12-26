import React, { useEffect, useState } from 'react';
import { Check, Copy, Smartphone, X } from 'lucide-react';
import type { AppCategory, AppEntry, SpaceProfile } from '../types/space';
import {
  buildDeviceCloneEntry,
  getNativeBridge,
  isRunningInNativeApk,
  isValidAndroidPackage,
  normalizeNativeApps,
  PHONE_CLONE_PRESETS,
  type NativeDeviceApp,
} from '../utils/nativeBridge';
import { BrandAppIcon } from './BrandAppIcon';

interface CloneAppModalProps {
  open: boolean;
  apps: AppEntry[];
  initialApp: AppEntry | null;
  onClose: () => void;
  onClone: (source: AppEntry, label: string, space: SpaceProfile, note: string) => void;
  onCloneDeviceApp: (entry: AppEntry) => void;
  onNotifyToast: (msg: string) => void;
}

const SPACES: { id: SpaceProfile; label: string; hint: string }[] = [
  { id: 'personal', label: 'Personal', hint: 'Main grid' },
  { id: 'work', label: 'Work', hint: 'Work tab' },
  { id: 'private', label: 'Vault', hint: 'PIN hidden' },
];

export const CloneAppModal: React.FC<CloneAppModalProps> = ({
  open,
  apps,
  initialApp,
  onClose,
  onClone,
  onCloneDeviceApp,
  onNotifyToast,
}) => {
  const cloneableApps = apps.filter((a) => !a.isClone);
  const [sourceTab, setSourceTab] = useState<'launcher' | 'phone'>('launcher');
  const [selectedId, setSelectedId] = useState('');
  const [selectedPkg, setSelectedPkg] = useState('');
  const [customPkg, setCustomPkg] = useState('');
  const [label, setLabel] = useState('');
  const [space, setSpace] = useState<SpaceProfile>('work');
  const [note, setNote] = useState('');
  const [filterText, setFilterText] = useState('');
  const [pkgError, setPkgError] = useState('');
  const [nativeApps, setNativeApps] = useState<NativeDeviceApp[]>([]);
  const [loadingPhone, setLoadingPhone] = useState(false);

  const inApk = isRunningInNativeApk();

  useEffect(() => {
    if (!open) return;
    setSourceTab(initialApp ? 'launcher' : 'launcher');
    const target = initialApp ?? cloneableApps[0] ?? apps[0] ?? null;
    if (target) {
      setSelectedId(target.id);
      const existingCount = apps.filter(
        (a) => a.parentAppId === target.id || a.id === target.id,
      ).length;
      setLabel(`${target.name} ${existingCount + 1}`);
      setSpace(target.space === 'work' ? 'personal' : 'work');
    } else {
      setSelectedId('');
      setLabel('');
      setSpace('work');
    }
    setSelectedPkg(PHONE_CLONE_PRESETS[0].packageName);
    setCustomPkg('');
    setPkgError('');
    setNote('');
    setFilterText('');
  }, [open, initialApp]);

  // Load real installed phone apps automatically when running inside the APK wrapper
  useEffect(() => {
    if (!open || sourceTab !== 'phone') return;
    const bridge = getNativeBridge();
    if (!bridge?.getInstalledApps) {
      setNativeApps([]);
      return;
    }
    let cancelled = false;
    setLoadingPhone(true);
    Promise.resolve(bridge.getInstalledApps())
      .then((list) => {
        if (cancelled) return;
        const clean = normalizeNativeApps(list);
        setNativeApps(clean);
        if (clean.length > 0 && !customPkg) {
          setSelectedPkg(clean[0].packageName);
          setLabel(`${clean[0].name} 2`);
        }
      })
      .catch(() => {
        if (!cancelled) setNativeApps([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingPhone(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, sourceTab]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const selectedApp = apps.find((a) => a.id === selectedId) ?? null;
  const q = filterText.trim().toLowerCase();

  const visibleCandidates = (cloneableApps.length > 0 ? cloneableApps : apps).filter((a) =>
    q ? a.name.toLowerCase().includes(q) : true,
  );

  const phoneItems: Array<{
    name: string;
    packageName: string;
    url?: string;
    iconKey?: string;
    accentHex?: string;
    iconDataUrl?: string;
    category?: AppCategory;
  }> =
    nativeApps.length > 0
      ? nativeApps.filter((a) =>
          q ? `${a.name} ${a.packageName}`.toLowerCase().includes(q) : true,
        )
      : PHONE_CLONE_PRESETS.filter((p) =>
          q ? `${p.name} ${p.packageName}`.toLowerCase().includes(q) : true,
        );

  const handlePickLauncherApp = (app: AppEntry) => {
    setSelectedId(app.id);
    const existingCount = apps.filter((a) => a.parentAppId === app.id || a.id === app.id).length;
    setLabel(`${app.name} ${existingCount + 1}`);
    setSpace(app.space === 'work' ? 'personal' : 'work');
  };

  const handlePickPhoneApp = (name: string, packageName: string) => {
    setSelectedPkg(packageName);
    setCustomPkg('');
    setPkgError('');
    setLabel(`${name} 2`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sourceTab === 'launcher') {
      if (!selectedApp) return;
      onClone(selectedApp, label.trim() || `${selectedApp.name} 2`, space, note.trim());
      onClose();
      return;
    }

    const pkg = (customPkg.trim() || selectedPkg).trim();
    if (!isValidAndroidPackage(pkg)) {
      setPkgError('Enter a valid Android package name (e.g. com.whatsapp).');
      return;
    }

    const matched = phoneItems.find((item) => item.packageName === pkg);
    const displayName = matched?.name ?? pkg.split('.').pop() ?? 'App';
    const finalLabel = label.trim() || `${displayName} 2`;

    const bridge = getNativeBridge();
    if (bridge?.clonePackage) {
      try {
        const res = await bridge.clonePackage(pkg, finalLabel);
        if (!res.ok) {
          setPkgError(res.error || 'Could not clone this app on the device.');
          return;
        }
      } catch {
        setPkgError('Device cloner failed for this app.');
        return;
      }
    }

    const entry = buildDeviceCloneEntry({
      name: displayName,
      packageName: pkg,
      label: finalLabel,
      space,
      note: note.trim() || undefined,
      url: matched?.url,
      iconKey: matched?.iconKey,
      accentHex: matched?.accentHex,
      category: matched?.category,
    });
    onCloneDeviceApp(entry);
    onNotifyToast(`Cloned "${entry.name}" to ${space} space`);
    onClose();
  };

  const canSubmit = sourceTab === 'launcher' ? Boolean(selectedApp) : Boolean(customPkg.trim() || selectedPkg);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="clone-modal-title"
    >
      <div
        className="w-full sm:max-w-lg max-h-[92vh] flex flex-col overflow-hidden rounded-t-[28px] sm:rounded-3xl bg-[#F6F7F8] dark:bg-[#1E2024] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="sm:hidden mx-auto mt-3 h-1 w-10 rounded-full bg-black/[0.14] dark:bg-white/[0.18]"
          aria-hidden="true"
        />

        <div className="flex items-center justify-between px-5 pt-4 pb-3 sm:pt-5">
          <div className="flex items-center gap-2.5">
            <Copy className="h-4.5 w-4.5 text-[#1FB863]" aria-hidden="true" />
            <h2
              id="clone-modal-title"
              className="font-display text-[19px] font-semibold tracking-tight text-[#141618] dark:text-[#F2F3F5]"
            >
              Clone app
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close clone dialog"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-black/[0.05] dark:bg-white/[0.07] text-[#525761] dark:text-[#A4ABB7] hover:bg-black/[0.09] dark:hover:bg-white/[0.12] transition"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 pb-5 space-y-4">
          {/* Source Switcher */}
          <div
            role="tablist"
            aria-label="Clone source"
            className="grid grid-cols-2 gap-1 rounded-full bg-[#E5E7EB] dark:bg-[#282B31] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={sourceTab === 'launcher'}
              onClick={() => setSourceTab('launcher')}
              className={`h-9 rounded-full text-[13px] font-semibold transition ${
                sourceTab === 'launcher'
                  ? 'bg-white dark:bg-[#1A1B1E] text-[#141618] dark:text-white shadow-sm'
                  : 'text-[#525761] dark:text-[#8E95A2]'
              }`}
            >
              Installed here
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={sourceTab === 'phone'}
              onClick={() => {
                setSourceTab('phone');
                const preset = PHONE_CLONE_PRESETS[0];
                if (!customPkg) {
                  setSelectedPkg(preset.packageName);
                  setLabel(`${preset.name} 2`);
                }
              }}
              className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-full text-[13px] font-semibold transition ${
                sourceTab === 'phone'
                  ? 'bg-white dark:bg-[#1A1B1E] text-[#141618] dark:text-white shadow-sm'
                  : 'text-[#525761] dark:text-[#8E95A2]'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span>From phone</span>
            </button>
          </div>

          {/* Step 1: Pick app */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor="clone-filter"
                className="text-[12.5px] font-medium text-[#646973] dark:text-[#8E95A2]"
              >
                {sourceTab === 'phone'
                  ? inApk && nativeApps.length > 0
                    ? 'Installed on this phone'
                    : 'Pick a phone app'
                  : 'Pick an app'}
              </label>
              <input
                id="clone-filter"
                type="search"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="Filter..."
                className="h-8.5 w-36 rounded-full bg-white dark:bg-[#282B31] px-3.5 text-xs text-[#141618] dark:text-[#F2F3F5] placeholder:text-[#737882] focus:outline-none focus:ring-2 focus:ring-[#1FB863]/45"
              />
            </div>

            {sourceTab === 'launcher' ? (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-44 overflow-y-auto p-0.5">
                {visibleCandidates.map((app) => {
                  const selected = app.id === selectedId;
                  return (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => handlePickLauncherApp(app)}
                      aria-pressed={selected}
                      className={`relative flex flex-col items-center gap-1.5 rounded-2xl p-2.5 text-center transition ${
                        selected
                          ? 'bg-[#1FB863]/14 ring-2 ring-inset ring-[#1FB863]'
                          : 'bg-white dark:bg-[#282B31] hover:bg-[#ECEEF1] dark:hover:bg-[#31343C]'
                      }`}
                    >
                      {selected && (
                        <span className="absolute top-2 right-2 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-[#1FB863] text-[#07180E]">
                          <Check className="h-2.5 w-2.5 stroke-[3]" />
                        </span>
                      )}
                      <BrandAppIcon
                        iconKey={app.iconKey}
                        monogram={app.monogram}
                        accentHex={app.accentHex}
                        name={app.name}
                        size="sm"
                      />
                      <span className="text-[11.5px] font-medium text-[#141618] dark:text-[#ECEEF1] line-clamp-1 w-full">
                        {app.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : loadingPhone ? (
              <p className="py-8 text-center text-xs text-[#646973] dark:text-[#8E95A2]">
                Reading apps from phone…
              </p>
            ) : (
              <div className="space-y-2.5">
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-40 overflow-y-auto p-0.5">
                  {phoneItems.map((item) => {
                    const selected = !customPkg.trim() && item.packageName === selectedPkg;
                    return (
                      <button
                        key={item.packageName}
                        type="button"
                        onClick={() => handlePickPhoneApp(item.name, item.packageName)}
                        aria-pressed={selected}
                        className={`relative flex flex-col items-center gap-1.5 rounded-2xl p-2.5 text-center transition ${
                          selected
                            ? 'bg-[#1FB863]/14 ring-2 ring-inset ring-[#1FB863]'
                            : 'bg-white dark:bg-[#282B31] hover:bg-[#ECEEF1] dark:hover:bg-[#31343C]'
                        }`}
                      >
                        {selected && (
                          <span className="absolute top-2 right-2 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-[#1FB863] text-[#07180E]">
                            <Check className="h-2.5 w-2.5 stroke-[3]" />
                          </span>
                        )}
                        {item.iconDataUrl ? (
                          <img
                            src={item.iconDataUrl}
                            alt={item.name}
                            className="h-10 w-10 rounded-xl object-cover"
                          />
                        ) : (
                          <BrandAppIcon
                            iconKey={item.iconKey}
                            monogram={item.name.slice(0, 2).toUpperCase()}
                            accentHex={item.accentHex ?? '#1FB863'}
                            name={item.name}
                            size="sm"
                          />
                        )}
                        <span className="text-[11.5px] font-medium text-[#141618] dark:text-[#ECEEF1] line-clamp-1 w-full">
                          {item.name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div>
                  <label
                    htmlFor="custom-pkg-input"
                    className="block text-[12px] text-[#646973] dark:text-[#8E95A2] mb-1.5"
                  >
                    Or enter any Android package name
                  </label>
                  <input
                    id="custom-pkg-input"
                    type="text"
                    value={customPkg}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCustomPkg(val);
                      setPkgError('');
                      const cleaned = val.trim();
                      if (isValidAndroidPackage(cleaned)) {
                        const seg = cleaned.split('.').pop() ?? '';
                        if (seg) {
                          setLabel(`${seg.charAt(0).toUpperCase()}${seg.slice(1)} 2`);
                        }
                      }
                    }}
                    placeholder="com.instagram.android"
                    className="h-10.5 w-full rounded-xl bg-white dark:bg-[#282B31] px-3.5 font-mono text-xs text-[#141618] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1FB863]/45"
                  />
                  {pkgError && (
                    <p className="mt-1 text-xs text-[#B91C1C] dark:text-[#F87171]">{pkgError}</p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Step 2: Label & Space */}
          <div className="space-y-3">
            <div>
              <label
                htmlFor="clone-modal-label"
                className="block text-[12px] font-medium text-[#646973] dark:text-[#8E95A2] mb-1.5"
              >
                Clone name
              </label>
              <input
                id="clone-modal-label"
                type="text"
                required
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="WhatsApp Work"
                className="h-11 w-full rounded-xl bg-white dark:bg-[#282B31] px-3.5 text-sm text-[#141618] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1FB863]/45"
              />
            </div>

            <div className="space-y-1.5">
              <span className="block text-[12px] font-medium text-[#646973] dark:text-[#8E95A2]">
                Place in
              </span>
              <div className="grid grid-cols-3 gap-2">
                {SPACES.map((opt) => {
                  const active = space === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSpace(opt.id)}
                      aria-pressed={active}
                      className={`flex flex-col items-start rounded-2xl px-3.5 py-2.5 text-left transition ${
                        active
                          ? 'bg-[#1FB863]/14 ring-2 ring-inset ring-[#1FB863]'
                          : 'bg-white dark:bg-[#282B31]'
                      }`}
                    >
                      <span className="text-[12.5px] font-semibold text-[#141618] dark:text-white">
                        {opt.label}
                      </span>
                      <span className="text-[11px] text-[#646973] dark:text-[#8E95A2] leading-tight mt-0.5">
                        {opt.hint}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="clone-modal-note"
                className="block text-[12px] font-medium text-[#646973] dark:text-[#8E95A2] mb-1.5"
              >
                Account note <span className="font-normal opacity-75">(optional)</span>
              </label>
              <input
                id="clone-modal-note"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Second SIM or business account"
                className="h-11 w-full rounded-xl bg-white dark:bg-[#282B31] px-3.5 text-sm text-[#141618] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1FB863]/45"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 text-[11.5px] leading-relaxed text-[#737882] dark:text-[#8E95A2]">
            <span>
              {inApk
                ? 'Clones directly via Android wrapper.'
                : 'In browser mode, this adds a dual-space tile. Use EMUI App Twin or the APK build for separate native logins.'}
            </span>
            {getNativeBridge()?.openAppTwinSettings && (
              <button
                type="button"
                onClick={() => getNativeBridge()?.openAppTwinSettings?.()}
                className="text-[#15803D] dark:text-[#34D37B] font-semibold hover:underline shrink-0"
              >
                App Twin
              </button>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-1 pb-safe">
            <button
              type="button"
              onClick={onClose}
              className="h-10.5 rounded-full px-4.5 text-[13.5px] font-medium text-[#525761] dark:text-[#A4ABB7] hover:bg-black/[0.05] dark:hover:bg-white/[0.07]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className="h-10.5 rounded-full bg-[#1FB863] hover:bg-[#19A357] disabled:opacity-40 px-5 text-[13.5px] font-semibold text-[#07180E] active:scale-[0.97] transition"
            >
              Create clone
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
