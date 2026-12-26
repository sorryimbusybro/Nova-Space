export type AppCategory =
  | 'google'
  | 'social'
  | 'productivity'
  | 'media'
  | 'custom';

export type SpaceProfile = 'personal' | 'work' | 'private';

export type SortMode = 'pinned' | 'mostUsed' | 'recent' | 'name';

export type NavTab = 'apps' | 'gms' | 'notifications' | 'vault' | 'offline';

export interface AppEntry {
  id: string;
  name: string;
  url: string;
  category: AppCategory;
  space: SpaceProfile;
  monogram: string;
  iconKey?: string;
  androidPackage?: string;
  accentHex: string;
  description: string;
  note?: string;
  pinned: boolean;
  isClone: boolean;
  parentAppId?: string;
  isCustom: boolean;
  launchCount: number;
  lastLaunchedAt?: number;
  createdAt: number;
  notificationsEnabled: boolean;
  gmsHint?: string;
  embeddable?: boolean;
}

export interface SetupStep {
  id: string;
  order: number;
  phase: 'Install' | 'Notifications' | 'Tuning';
  title: string;
  summary: string;
  menuPath: string;
  completedHint: string;
  sourceUrl?: string;
  sourceLabel?: string;
}

export interface OfficialSource {
  id: string;
  name: string;
  category: 'Core GMS' | 'App Store' | 'Virtual Space' | 'Open Client';
  maintainer: string;
  license: string;
  adPolicy: string;
  novaStatus: string;
  summary: string;
  url: string;
  recommendedFor: string;
}

export interface ComparisonRow {
  criterion: string;
  novaspace: string;
  microgAurora: string;
  gbox: string;
  gspace: string;
}

export interface NotificationItem {
  id: string;
  appId?: string;
  appName: string;
  title: string;
  body: string;
  timestamp: number;
  read: boolean;
  kind: 'reminder' | 'system' | 'test';
  scheduledFor?: number;
  delivered?: boolean;
}

export interface QuietHours {
  enabled: boolean;
  start: string; // HH:MM
  end: string; // HH:MM
}

export interface VaultConfig {
  pinHash: string | null;
  autoLockMinutes: number;
}

export interface NovaSpaceState {
  version: number;
  apps: AppEntry[];
  completedStepIds: string[];
  notifications: NotificationItem[];
  quietHours: QuietHours;
  vault: VaultConfig;
  defaultSpace: 'all' | 'personal' | 'work';
  sortMode: SortMode;
}

export interface AppInputDraft {
  name: string;
  url: string;
  category: AppCategory;
  space: SpaceProfile;
  accentHex: string;
  description: string;
  note?: string;
  notificationsEnabled?: boolean;
  embeddable?: boolean;
}
