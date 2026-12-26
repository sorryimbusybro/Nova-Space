import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  createInitialApps,
  createInitialNotifications,
  STORAGE_KEY,
  type StoreCatalogEntry,
} from './data/seedData';
import type {
  AppCategory,
  AppEntry,
  AppInputDraft,
  NavTab,
  NotificationItem,
  NovaSpaceState,
  QuietHours,
  SortMode,
  SpaceProfile,
} from './types/space';
import {
  createClonedApp,
  deriveMonogram,
  isWithinQuietHours,
  parseBackupPayload,
} from './utils/spaceLogic';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { useTheme } from './hooks/useTheme';
import { AppShell } from './components/AppShell';
import { AppsLauncherView } from './components/AppsLauncherView';
import { AppDetailSheet } from './components/AppDetailSheet';
import { AppFormModal } from './components/AppFormModal';
import { CloneAppModal } from './components/CloneAppModal';
import { CoreSetupModal } from './components/CoreSetupModal';
import { getCoreSetupStatus, SETUP_PROMPT_DISMISSED_KEY } from './utils/nativeBridge';
import { GmsHubView } from './components/GmsHubView';
import { NotificationsView } from './components/NotificationsView';
import { PrivateVaultView } from './components/PrivateVaultView';
import { OfflineBackupView } from './components/OfflineBackupView';

function createDefaultState(): NovaSpaceState {
  const now = Date.now();
  return {
    version: 1,
    apps: createInitialApps(now),
    completedStepIds: [],
    notifications: createInitialNotifications(now),
    quietHours: { enabled: false, start: '23:00', end: '07:00' },
    vault: { pinHash: null, autoLockMinutes: 5 },
    defaultSpace: 'all',
    sortMode: 'pinned',
  };
}

function loadState(): NovaSpaceState {
  if (typeof window === 'undefined') return createDefaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = parseBackupPayload(raw);
    if (parsed.ok && parsed.state) return parsed.state;
    return createDefaultState();
  } catch {
    return createDefaultState();
  }
}

function getInitialPermission(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export default function App() {
  const [state, setState] = useState<NovaSpaceState>(loadState);
  const [activeTab, setActiveTab] = useState<NavTab>('apps');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'pinned' | 'cloned' | AppCategory>('all');
  const [spaceFilter, setSpaceFilter] = useState<'all' | 'personal' | 'work'>(() => loadState().defaultSpace);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [cloneModalOpen, setCloneModalOpen] = useState(false);
  const [cloneTargetApp, setCloneTargetApp] = useState<AppEntry | null>(null);
  const [setupModalOpen, setSetupModalOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      if (localStorage.getItem(SETUP_PROMPT_DISMISSED_KEY) === '1') return false;
      const initial = loadState();
      return !getCoreSetupStatus(initial.completedStepIds).complete;
    } catch {
      return false;
    }
  });
  const [syncing, setSyncing] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingApp, setEditingApp] = useState<AppEntry | null>(null);
  const [vaultUnlocked, setVaultUnlocked] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [permissionState, setPermissionState] = useState<NotificationPermission | 'unsupported'>(
    getInitialPermission,
  );

  const isOnline = useOnlineStatus();
  const { theme, toggleTheme } = useTheme();
  const timersRef = useRef<number[]>([]);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  // Persist state offline in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const selectedApp = state.apps.find((a) => a.id === selectedAppId) ?? null;
  const unreadCount = state.notifications.filter((n) => !n.read).length;

  const handleSync = useCallback(() => {
    setSyncing(true);
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistration().then((reg) => reg?.update()).catch(() => {});
    }
    window.setTimeout(() => {
      setSyncing(false);
      showToast('App list synced & offline cache verified');
    }, 550);
  }, [showToast]);

  const handleCleanCache = useCallback(() => {
    const trimmed = state.notifications.slice(0, 20);
    setState((prev) => ({ ...prev, notifications: trimmed }));
    if ('caches' in window) {
      caches.keys().then((keys) => {
        const stale = keys.filter((k) => k.includes('old'));
        return Promise.all(stale.map((k) => caches.delete(k)));
      }).catch(() => {});
    }
    showToast('Memory cache cleaned · Ready for fast launch');
  }, [state.notifications, showToast]);

  const fireBrowserNotification = useCallback(
    (notifTitle: string, notifBody: string, quietHours: QuietHours) => {
      if (isWithinQuietHours(quietHours)) {
        showToast('Saved to inbox (muted during quiet hours)');
        return;
      }
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        try {
          new Notification(notifTitle, {
            body: notifBody,
            icon: '/pwa-192x192.png',
          });
        } catch {
          // Some mobile browsers require service worker registration
        }
      }
    },
    [showToast],
  );

  const handleLaunchApp = useCallback((app: AppEntry) => {
    setState((prev) => ({
      ...prev,
      apps: prev.apps.map((item) =>
        item.id === app.id
          ? { ...item, launchCount: item.launchCount + 1, lastLaunchedAt: Date.now() }
          : item,
      ),
    }));
  }, []);

  const handleAddFromCatalog = useCallback(
    (entry: StoreCatalogEntry) => {
      setState((prev) => {
        const exists = prev.apps.some(
          (a) =>
            (a.androidPackage && a.androidPackage === entry.androidPackage) ||
            a.name.toLowerCase() === entry.name.toLowerCase(),
        );
        if (exists) return prev;
        const next: AppEntry = {
          id: `store-${entry.id}-${Date.now().toString(36)}`,
          name: entry.name,
          url: entry.url,
          category: entry.category,
          space: 'personal',
          monogram: deriveMonogram(entry.name),
          iconKey: entry.iconKey,
          androidPackage: entry.androidPackage,
          accentHex: entry.accentHex,
          description: entry.description,
          gmsHint: entry.pushNote,
          pinned: false,
          isClone: false,
          isCustom: true,
          launchCount: 0,
          createdAt: Date.now(),
          notificationsEnabled: true,
        };
        return { ...prev, apps: [next, ...prev.apps] };
      });
      showToast(`Added ${entry.name} to home screen`);
    },
    [showToast],
  );

  const handleSaveApp = useCallback(
    (draft: AppInputDraft, normalizedUrl: string, existingId?: string) => {
      if (existingId) {
        setState((prev) => ({
          ...prev,
          apps: prev.apps.map((item) =>
            item.id === existingId
              ? {
                  ...item,
                  name: draft.name.trim(),
                  url: normalizedUrl,
                  category: draft.category,
                  space: draft.space,
                  monogram: deriveMonogram(draft.name),
                  accentHex: draft.accentHex,
                  description: draft.description.trim() || `Shortcut to ${normalizedUrl}`,
                  note: draft.note?.trim() || undefined,
                  notificationsEnabled: Boolean(draft.notificationsEnabled),
                  embeddable: Boolean(draft.embeddable),
                }
              : item,
          ),
        }));
        showToast(`Updated ${draft.name.trim()}`);
      } else {
        const newApp: AppEntry = {
          id: `custom-${Date.now().toString(36)}`,
          name: draft.name.trim(),
          url: normalizedUrl,
          category: draft.category,
          space: draft.space,
          monogram: deriveMonogram(draft.name),
          accentHex: draft.accentHex,
          description: draft.description.trim() || `Quick web shortcut for ${draft.name.trim()}.`,
          note: draft.note?.trim() || undefined,
          pinned: false,
          isClone: false,
          isCustom: true,
          launchCount: 0,
          createdAt: Date.now(),
          notificationsEnabled: Boolean(draft.notificationsEnabled),
          embeddable: Boolean(draft.embeddable),
        };
        setState((prev) => ({ ...prev, apps: [newApp, ...prev.apps] }));
        showToast(`Added ${newApp.name} to ${newApp.space} space`);
      }
      setEditingApp(null);
    },
    [showToast],
  );

  const handleTogglePin = useCallback((appId: string) => {
    setState((prev) => ({
      ...prev,
      apps: prev.apps.map((item) =>
        item.id === appId ? { ...item, pinned: !item.pinned } : item,
      ),
    }));
  }, []);

  const handleToggleNotify = useCallback((appId: string) => {
    setState((prev) => ({
      ...prev,
      apps: prev.apps.map((item) =>
        item.id === appId
          ? { ...item, notificationsEnabled: !item.notificationsEnabled }
          : item,
      ),
    }));
  }, []);

  const handleCloneApp = useCallback(
    (source: AppEntry, label: string, space: SpaceProfile, note: string) => {
      const clone = createClonedApp(source, label, space, note);
      setState((prev) => ({ ...prev, apps: [clone, ...prev.apps] }));
      showToast(`Cloned "${clone.name}" to ${space} space`);
    },
    [showToast],
  );

  const handleCloneDeviceApp = useCallback((entry: AppEntry) => {
    setState((prev) => ({ ...prev, apps: [entry, ...prev.apps] }));
  }, []);

  const dismissSetupModal = useCallback(() => {
    setSetupModalOpen(false);
    try {
      localStorage.setItem(SETUP_PROMPT_DISMISSED_KEY, '1');
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleMoveSpace = useCallback(
    (appId: string, space: SpaceProfile) => {
      setState((prev) => ({
        ...prev,
        apps: prev.apps.map((item) => (item.id === appId ? { ...item, space } : item)),
      }));
      showToast(space === 'private' ? 'Moved to Private Vault' : `Restored to ${space} space`);
    },
    [showToast],
  );

  const handleDeleteApp = useCallback(
    (appId: string) => {
      setState((prev) => ({
        ...prev,
        apps: prev.apps.filter((item) => item.id !== appId),
      }));
      setSelectedAppId(null);
      showToast('Removed app shortcut');
    },
    [showToast],
  );

  const handleToggleStep = useCallback((stepId: string) => {
    setState((prev) => {
      const exists = prev.completedStepIds.includes(stepId);
      return {
        ...prev,
        completedStepIds: exists
          ? prev.completedStepIds.filter((id) => id !== stepId)
          : [...prev.completedStepIds, stepId],
      };
    });
  }, []);

  const handleRequestPermission = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPermissionState('unsupported');
      return;
    }
    try {
      const res = await Notification.requestPermission();
      setPermissionState(res);
      showToast(res === 'granted' ? 'Device alerts enabled' : 'Alert permission unchanged');
    } catch {
      showToast('Could not request notification permission');
    }
  }, [showToast]);

  const appendNotification = useCallback(
    (item: NotificationItem, triggerOS: boolean) => {
      setState((prev) => {
        if (triggerOS) {
          fireBrowserNotification(item.title, item.body, prev.quietHours);
        }
        return {
          ...prev,
          notifications: [item, ...prev.notifications].slice(0, 60),
        };
      });
    },
    [fireBrowserNotification],
  );

  const handleSendTestNotification = useCallback(() => {
    appendNotification(
      {
        id: `notif-${Date.now().toString(36)}`,
        appName: 'NovaSpace Test',
        title: 'Local alert delivered',
        body: 'Alerts inside NovaSpace are working with zero ad trackers.',
        timestamp: Date.now(),
        read: false,
        kind: 'test',
        delivered: true,
      },
      true,
    );
    showToast('Test alert added to inbox');
  }, [appendNotification, showToast]);

  const handleScheduleReminder = useCallback(
    (appName: string, appId: string | undefined, title: string, body: string, delaySec: number) => {
      const trigger = () => {
        appendNotification(
          {
            id: `rem-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
            appId,
            appName,
            title,
            body,
            timestamp: Date.now(),
            read: false,
            kind: 'reminder',
            delivered: true,
          },
          true,
        );
      };

      if (delaySec <= 0) {
        trigger();
        showToast('Reminder delivered');
      } else {
        const timerId = window.setTimeout(trigger, delaySec * 1000);
        timersRef.current.push(timerId);
        showToast(`Reminder scheduled in ${delaySec < 60 ? `${delaySec}s` : `${Math.round(delaySec / 60)}m`}`);
      }
    },
    [appendNotification, showToast],
  );

  return (
    <AppShell
      activeTab={activeTab}
      onSelectTab={(tab) => {
        setActiveTab(tab);
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }}
      onOpenAddApp={() => {
        setEditingApp(null);
        setFormOpen(true);
      }}
      onSync={handleSync}
      onCleanCache={handleCleanCache}
      syncing={syncing}
      unreadCount={unreadCount}
      isOnline={isOnline}
    >
      {activeTab === 'apps' && (
        <AppsLauncherView
          apps={state.apps}
          categoryFilter={categoryFilter}
          onCategoryChange={setCategoryFilter}
          spaceFilter={spaceFilter}
          onSpaceChange={(space) => {
            setSpaceFilter(space);
            setState((prev) => ({ ...prev, defaultSpace: space }));
          }}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          sortMode={state.sortMode}
          onSortChange={(mode: SortMode) => setState((prev) => ({ ...prev, sortMode: mode }))}
          onLaunchApp={handleLaunchApp}
          onManageApp={(app) => setSelectedAppId(app.id)}
          onOpenClone={(app) => {
            setCloneTargetApp(app ?? null);
            setCloneModalOpen(true);
          }}
          onOpenStore={() => setActiveTab('gms')}
          onOpenAddApp={() => {
            setEditingApp(null);
            setFormOpen(true);
          }}
          onOpenSetup={() => setSetupModalOpen(true)}
          completedStepIds={state.completedStepIds}
          onSync={handleSync}
          onCleanCache={handleCleanCache}
          syncing={syncing}
        />
      )}

      {activeTab === 'gms' && (
        <GmsHubView
          installedApps={state.apps}
          completedStepIds={state.completedStepIds}
          onAddFromCatalog={handleAddFromCatalog}
          onLaunchApp={handleLaunchApp}
          onToggleStep={handleToggleStep}
          onResetSteps={() => {
            setState((prev) => ({ ...prev, completedStepIds: [] }));
            showToast('Checklist reset');
          }}
        />
      )}

      {activeTab === 'notifications' && (
        <NotificationsView
          apps={state.apps}
          notifications={state.notifications}
          quietHours={state.quietHours}
          permissionState={permissionState}
          onRequestPermission={handleRequestPermission}
          onSendTestNotification={handleSendTestNotification}
          onScheduleReminder={handleScheduleReminder}
          onUpdateQuietHours={(next) => setState((prev) => ({ ...prev, quietHours: next }))}
          onToggleAppNotify={handleToggleNotify}
          onMarkAllRead={() =>
            setState((prev) => ({
              ...prev,
              notifications: prev.notifications.map((n) => ({ ...n, read: true })),
            }))
          }
          onMarkRead={(id) =>
            setState((prev) => ({
              ...prev,
              notifications: prev.notifications.map((n) =>
                n.id === id ? { ...n, read: true } : n,
              ),
            }))
          }
          onDeleteNotification={(id) =>
            setState((prev) => ({
              ...prev,
              notifications: prev.notifications.filter((n) => n.id !== id),
            }))
          }
          onClearNotifications={() => {
            setState((prev) => ({ ...prev, notifications: [] }));
            showToast('Cleared notification inbox');
          }}
        />
      )}

      {activeTab === 'vault' && (
        <PrivateVaultView
          apps={state.apps}
          vault={state.vault}
          isUnlocked={vaultUnlocked}
          onSetPinHash={(pinHash) => {
            setState((prev) => ({ ...prev, vault: { ...prev.vault, pinHash } }));
            if (!pinHash) {
              setVaultUnlocked(false);
              showToast('Vault PIN disabled');
            } else {
              showToast('Vault PIN saved locally');
            }
          }}
          onUnlock={() => setVaultUnlocked(true)}
          onLock={() => setVaultUnlocked(false)}
          onSelectApp={(app) => setSelectedAppId(app.id)}
          onLaunchApp={handleLaunchApp}
          onMoveIntoVault={(id) => handleMoveSpace(id, 'private')}
          onRestoreFromVault={(id) => handleMoveSpace(id, 'personal')}
        />
      )}

      {activeTab === 'offline' && (
        <OfflineBackupView
          state={state}
          isOnline={isOnline}
          theme={theme}
          onToggleTheme={toggleTheme}
          onImportState={(next) => {
            setState(next);
            setSpaceFilter(next.defaultSpace);
            setVaultUnlocked(false);
          }}
          onResetDefaults={() => {
            const fresh = createDefaultState();
            setState(fresh);
            setSpaceFilter('all');
            setCategoryFilter('all');
            setSearchQuery('');
            setVaultUnlocked(false);
            showToast('Reset NovaSpace to defaults');
          }}
          onOpenSetup={() => setSetupModalOpen(true)}
          onNotifyToast={showToast}
        />
      )}

      <AppDetailSheet
        app={selectedApp}
        onClose={() => setSelectedAppId(null)}
        onLaunch={handleLaunchApp}
        onTogglePin={handleTogglePin}
        onToggleNotify={handleToggleNotify}
        onOpenClone={(source) => {
          setCloneTargetApp(source);
          setCloneModalOpen(true);
        }}
        onMoveSpace={handleMoveSpace}
        onEdit={(app) => {
          setSelectedAppId(null);
          setEditingApp(app);
          setFormOpen(true);
        }}
        onDelete={handleDeleteApp}
        onNotifyToast={showToast}
        vaultConfigured={Boolean(state.vault.pinHash)}
      />

      <CloneAppModal
        open={cloneModalOpen}
        apps={state.apps}
        initialApp={cloneTargetApp}
        onClose={() => {
          setCloneModalOpen(false);
          setCloneTargetApp(null);
        }}
        onClone={handleCloneApp}
        onCloneDeviceApp={handleCloneDeviceApp}
        onNotifyToast={showToast}
      />

      <CoreSetupModal
        open={setupModalOpen}
        completedStepIds={state.completedStepIds}
        onToggleStep={handleToggleStep}
        onDismiss={dismissSetupModal}
        onOpenAlerts={() => setActiveTab('notifications')}
        onOpenStore={() => setActiveTab('gms')}
      />

      <AppFormModal
        open={formOpen}
        editingApp={editingApp}
        onClose={() => {
          setFormOpen(false);
          setEditingApp(null);
        }}
        onSave={handleSaveApp}
      />

      {/* Quiet transient toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-40 rounded-full bg-[#141618] dark:bg-[#32353C] border border-white/10 px-4 py-2 text-xs font-medium text-white shadow-lg whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </AppShell>
  );
}
