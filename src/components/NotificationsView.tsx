import React, { useState } from 'react';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import { APP_NOTIFICATION_GUIDES } from '../data/seedData';
import type { AppEntry, NotificationItem, QuietHours } from '../types/space';
import { formatRelativeTime, isWithinQuietHours } from '../utils/spaceLogic';
import { BrandAppIcon } from './BrandAppIcon';

interface NotificationsViewProps {
  apps: AppEntry[];
  notifications: NotificationItem[];
  quietHours: QuietHours;
  permissionState: NotificationPermission | 'unsupported';
  onRequestPermission: () => void;
  onSendTestNotification: () => void;
  onScheduleReminder: (appName: string, appId: string | undefined, title: string, body: string, delaySec: number) => void;
  onUpdateQuietHours: (next: QuietHours) => void;
  onToggleAppNotify: (appId: string) => void;
  onMarkAllRead: () => void;
  onMarkRead: (id: string) => void;
  onDeleteNotification: (id: string) => void;
  onClearNotifications: () => void;
}

const PERMISSION_LABELS: Record<NotificationPermission | 'unsupported', string> = {
  granted: 'Allowed on this device',
  denied: 'Blocked in browser settings',
  default: 'Not enabled yet',
  unsupported: 'Unavailable in this browser',
};

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  apps,
  notifications,
  quietHours,
  permissionState,
  onRequestPermission,
  onSendTestNotification,
  onScheduleReminder,
  onUpdateQuietHours,
  onToggleAppNotify,
  onMarkAllRead,
  onMarkRead,
  onDeleteNotification,
  onClearNotifications,
}) => {
  const [selectedAppId, setSelectedAppId] = useState<string>('general');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [delaySec, setDelaySec] = useState<number>(0);
  const [formError, setFormError] = useState('');

  const quietNow = isWithinQuietHours(quietHours);
  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Enter a title first.');
      return;
    }
    const targetApp = apps.find((a) => a.id === selectedAppId);
    onScheduleReminder(
      targetApp?.name ?? 'NovaSpace',
      targetApp?.id,
      title.trim(),
      body.trim() || 'Reminder from NovaSpace.',
      delaySec,
    );
    setTitle('');
    setBody('');
    setDelaySec(0);
    setFormError('');
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between border-b border-black/[0.08] dark:border-white/[0.08] pb-5">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-[28px] font-semibold tracking-tight text-[#141618] dark:text-[#E8EAED]">
            Alerts &amp; notification fixes
          </h1>
          <p className="text-sm text-[#5A606B] dark:text-[#9CA3AF]">
            Fix delayed alerts for Instagram, TikTok, WhatsApp, and YouTube on Huawei EMUI 12.
          </p>
        </div>

        <div className="text-xs sm:text-sm text-[#5A606B] dark:text-[#9CA3AF] tabular-nums">
          <strong className="font-medium text-[#141618] dark:text-[#E8EAED]">{unreadCount}</strong> unread
          <span className="mx-2" aria-hidden="true">·</span>
          <span>{quietNow ? 'Quiet hours on' : 'Alerts on'}</span>
        </div>
      </section>

      {/* Per-App EMUI 12 Notification Fixes */}
      <section className="space-y-3.5">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#141618] dark:text-[#E8EAED]">
            Fix notifications by app
          </h2>
          <p className="text-xs sm:text-sm text-[#5A606B] dark:text-[#9CA3AF]">
            EMUI 12 stops background push to save battery. Apply these settings on your Nova Y70.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {APP_NOTIFICATION_GUIDES.map((guide) => (
            <article
              key={guide.id}
              className="rounded-2xl border border-black/[0.06] dark:border-white/[0.06] bg-white dark:bg-[#282A2E] p-4 space-y-2.5"
            >
              <div className="flex items-center gap-3">
                <BrandAppIcon
                  iconKey={guide.iconKey}
                  monogram={guide.monogram}
                  accentHex={guide.accentHex}
                  name={guide.name}
                  size="sm"
                />
                <div className="min-w-0">
                  <h3 className="font-display text-[15px] font-semibold text-[#141618] dark:text-[#E8EAED] truncate">
                    {guide.name}
                  </h3>
                  <p className="text-[11.5px] text-[#6B7280] dark:text-[#9CA3AF] truncate">
                    {guide.pushSource}
                  </p>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-[#5A606B] dark:text-[#C5CBD6]">
                {guide.fix}
              </p>
              <div className="text-[11px] font-mono text-[#1FB863]">
                Battery: {guide.batteryMode}
              </div>
            </article>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Permission, Reminder Composer, Quiet Hours */}
        <div className="lg:col-span-5 space-y-5">
          <section className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#282A2E] p-5 space-y-3.5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-semibold text-[#141618] dark:text-[#E8EAED]">
                  Browser alerts
                </h2>
                <p className="mt-0.5 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                  {PERMISSION_LABELS[permissionState]}
                </p>
              </div>
              <Bell className="h-5 w-5 text-[#6B7280] dark:text-[#9CA3AF]" aria-hidden="true" />
            </div>
            <p className="text-xs leading-relaxed text-[#5A606B] dark:text-[#9CA3AF]">
              Uses your browser&apos;s built-in alerts with no tracking or push ads. Native app notifications still rely on microG and the EMUI settings above.
            </p>
            <div className="flex flex-wrap gap-2">
              {permissionState === 'default' && (
                <button
                  type="button"
                  onClick={onRequestPermission}
                  className="h-10 rounded-xl bg-[#1FB863] hover:bg-[#19A357] px-4 text-xs font-semibold text-[#0B1610] transition-colors"
                >
                  Allow alerts
                </button>
              )}
              <button
                type="button"
                onClick={onSendTestNotification}
                className="h-10 rounded-xl border border-black/[0.1] dark:border-white/[0.1] px-4 text-xs font-medium text-[#141618] dark:text-[#E8EAED] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors"
              >
                Send test
              </button>
            </div>
          </section>

          <form
            onSubmit={handleSchedule}
            className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#282A2E] p-5 space-y-3.5"
            noValidate
          >
            <h2 className="font-display text-base font-semibold text-[#141618] dark:text-[#E8EAED]">
              Quick reminder
            </h2>

            <div>
              <label htmlFor="rem-app" className="block text-xs font-medium text-[#5A606B] dark:text-[#9CA3AF] mb-1">
                App
              </label>
              <select
                id="rem-app"
                value={selectedAppId}
                onChange={(e) => setSelectedAppId(e.target.value)}
                className="h-10 w-full rounded-xl border border-black/[0.1] dark:border-white/[0.1] bg-[#F8F9FA] dark:bg-[#1F2023] px-3 text-sm text-[#141618] dark:text-[#E8EAED] focus:border-[#1FB863] focus:outline-none"
              >
                <option value="general">General</option>
                {apps
                  .filter((a) => a.space !== 'private')
                  .map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label htmlFor="rem-title" className="block text-xs font-medium text-[#5A606B] dark:text-[#9CA3AF] mb-1">
                Title
              </label>
              <input
                id="rem-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setFormError('');
                }}
                placeholder="e.g. Check messages"
                className="h-10 w-full rounded-xl border border-black/[0.1] dark:border-white/[0.1] bg-[#F8F9FA] dark:bg-[#1F2023] px-3 text-sm text-[#141618] dark:text-[#E8EAED] focus:border-[#1FB863] focus:outline-none"
              />
              {formError && (
                <p className="mt-1 text-xs text-[#B91C1C] dark:text-[#F87171]">{formError}</p>
              )}
            </div>

            <div>
              <label htmlFor="rem-body" className="block text-xs font-medium text-[#5A606B] dark:text-[#9CA3AF] mb-1">
                Note (optional)
              </label>
              <input
                id="rem-body"
                type="text"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Short message"
                className="h-10 w-full rounded-xl border border-black/[0.1] dark:border-white/[0.1] bg-[#F8F9FA] dark:bg-[#1F2023] px-3 text-sm text-[#141618] dark:text-[#E8EAED] focus:border-[#1FB863] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="rem-delay" className="block text-xs font-medium text-[#5A606B] dark:text-[#9CA3AF] mb-1">
                When
              </label>
              <select
                id="rem-delay"
                value={delaySec}
                onChange={(e) => setDelaySec(Number(e.target.value))}
                className="h-10 w-full rounded-xl border border-black/[0.1] dark:border-white/[0.1] bg-[#F8F9FA] dark:bg-[#1F2023] px-3 text-sm text-[#141618] dark:text-[#E8EAED] focus:border-[#1FB863] focus:outline-none"
              >
                <option value={0}>Right now</option>
                <option value={5}>5 seconds</option>
                <option value={30}>30 seconds</option>
                <option value={60}>1 minute</option>
                <option value={300}>5 minutes</option>
              </select>
            </div>

            <button
              type="submit"
              className="h-10 w-full rounded-xl bg-[#141618] hover:bg-[#272B35] dark:bg-[#E8EAED] dark:hover:bg-white dark:text-[#141618] text-sm font-medium text-white transition-colors"
            >
              {delaySec === 0 ? 'Send now' : 'Schedule'}
            </button>
          </form>

          <section className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#282A2E] p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-semibold text-[#141618] dark:text-[#E8EAED]">
                  Quiet hours
                </h2>
                <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                  Pause pop-up alerts overnight.
                </p>
              </div>
              <label className="relative inline-flex cursor-pointer items-center">
                <input
                  type="checkbox"
                  checked={quietHours.enabled}
                  onChange={(e) =>
                    onUpdateQuietHours({ ...quietHours, enabled: e.target.checked })
                  }
                  className="sr-only peer"
                  aria-label="Enable quiet hours"
                />
                <span className="h-6 w-11 rounded-full bg-[#CBD2DD] dark:bg-[#3A3D45] peer-checked:bg-[#1FB863] transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5" />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="qh-start" className="block text-xs text-[#6B7280] dark:text-[#9CA3AF] mb-1">
                  Start
                </label>
                <input
                  id="qh-start"
                  type="time"
                  value={quietHours.start}
                  onChange={(e) => onUpdateQuietHours({ ...quietHours, start: e.target.value })}
                  className="h-10 w-full rounded-xl border border-black/[0.1] dark:border-white/[0.1] bg-[#F8F9FA] dark:bg-[#1F2023] px-3 font-mono text-sm text-[#141618] dark:text-[#E8EAED]"
                />
              </div>
              <div>
                <label htmlFor="qh-end" className="block text-xs text-[#6B7280] dark:text-[#9CA3AF] mb-1">
                  End
                </label>
                <input
                  id="qh-end"
                  type="time"
                  value={quietHours.end}
                  onChange={(e) => onUpdateQuietHours({ ...quietHours, end: e.target.value })}
                  className="h-10 w-full rounded-xl border border-black/[0.1] dark:border-white/[0.1] bg-[#F8F9FA] dark:bg-[#1F2023] px-3 font-mono text-sm text-[#141618] dark:text-[#E8EAED]"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Inbox + EMUI 3-menu summary + Per-app toggles */}
        <div className="lg:col-span-7 space-y-5">
          <section className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#282A2E]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.08] dark:border-white/[0.08] px-5 py-4">
              <h2 className="font-display text-base font-semibold text-[#141618] dark:text-[#E8EAED]">
                Inbox
              </h2>
              {notifications.length > 0 && (
                <div className="flex items-center gap-3 text-xs">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={onMarkAllRead}
                      className="inline-flex items-center gap-1 font-medium text-[#1FB863] hover:underline"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      <span>Mark read</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onClearNotifications}
                    className="inline-flex items-center gap-1 text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#141618] dark:hover:text-white"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Clear</span>
                  </button>
                </div>
              )}
            </div>

            {notifications.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                No alerts yet.
              </div>
            ) : (
              <ul className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
                {notifications.map((n) => (
                  <li key={n.id} className="px-5 py-4 flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onMarkRead(n.id)}
                      className="text-left flex-1 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1FB863] rounded"
                    >
                      <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                        <span className="font-medium text-[#141618] dark:text-[#E8EAED]">{n.appName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatRelativeTime(n.timestamp)}</span>
                        {!n.read && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-[#1FB863]">Unread</span>
                          </>
                        )}
                      </div>
                      <p className="mt-1 text-sm font-medium text-[#141618] dark:text-[#E8EAED]">
                        {n.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#5A606B] dark:text-[#9CA3AF]">
                        {n.body}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteNotification(n.id)}
                      aria-label={`Dismiss ${n.title}`}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#7B8290] hover:bg-black/[0.05] dark:hover:bg-white/[0.06]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#282A2E] p-5 space-y-3">
            <h2 className="font-display text-base font-semibold text-[#141618] dark:text-[#E8EAED]">
              The 3 EMUI 12 menus to check once
            </h2>
            <div className="divide-y divide-black/[0.06] dark:divide-white/[0.06] text-sm">
              <div className="py-2.5">
                <p className="font-medium text-[#141618] dark:text-[#E8EAED]">
                  1. Battery optimization &rarr; Don&apos;t allow
                </p>
                <p className="mt-0.5 font-mono text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                  Settings &gt; Apps &gt; ⋮ &gt; Special access &gt; Battery optimization
                </p>
              </div>
              <div className="py-2.5">
                <p className="font-medium text-[#141618] dark:text-[#E8EAED]">
                  2. App launch &rarr; Manage manually (all 3 ON)
                </p>
                <p className="mt-0.5 font-mono text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                  Settings &gt; Battery &gt; App launch
                </p>
              </div>
              <div className="py-2.5">
                <p className="font-medium text-[#141618] dark:text-[#E8EAED]">
                  3. Lock microG in Recent Apps + 60s ping
                </p>
                <p className="mt-0.5 font-mono text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                  Pull down card for padlock · microG &gt; Cloud Messaging &gt; Advanced
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#282A2E] p-5 space-y-3">
            <h2 className="font-display text-base font-semibold text-[#141618] dark:text-[#E8EAED]">
              Reminder toggles
            </h2>
            <div className="divide-y divide-black/[0.06] dark:divide-white/[0.06] max-h-72 overflow-y-auto">
              {apps
                .filter((a) => a.space !== 'private')
                .map((app) => (
                  <div key={app.id} className="flex items-center justify-between py-2.5 gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <BrandAppIcon
                        iconKey={app.iconKey}
                        monogram={app.monogram}
                        accentHex={app.accentHex}
                        name={app.name}
                        size="sm"
                      />
                      <span className="text-sm text-[#141618] dark:text-white truncate">
                        {app.name}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleAppNotify(app.id)}
                      aria-pressed={app.notificationsEnabled}
                      className={`h-8 rounded-lg px-3 text-xs font-medium transition-colors shrink-0 ${
                        app.notificationsEnabled
                          ? 'bg-[#1FB863] text-[#0B1610]'
                          : 'border border-black/[0.1] dark:border-white/[0.1] text-[#6B7280] dark:text-[#9CA3AF]'
                      }`}
                    >
                      {app.notificationsEnabled ? 'On' : 'Muted'}
                    </button>
                  </div>
                ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
