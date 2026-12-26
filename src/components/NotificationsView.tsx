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
      <section className="flex flex-col gap-1.5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-display text-[24px] sm:text-[28px] font-semibold tracking-tight text-[#141618] dark:text-[#F2F3F5]">
            Alerts
          </h1>
          <p className="text-[13.5px] sm:text-sm text-[#646973] dark:text-[#8E95A2]">
            Fix delayed notifications for Instagram, TikTok, WhatsApp, and YouTube on EMUI 12.
          </p>
        </div>

        <div className="text-[13px] text-[#646973] dark:text-[#8E95A2] tabular-nums">
          <strong className="font-semibold text-[#141618] dark:text-[#F2F3F5]">{unreadCount}</strong> unread
          <span className="mx-2" aria-hidden="true">·</span>
          <span>{quietNow ? 'Quiet hours on' : 'Alerts active'}</span>
        </div>
      </section>

      {/* Per-App EMUI 12 Notification Fixes */}
      <section className="space-y-3.5">
        <div className="space-y-0.5">
          <h2 className="font-display text-lg font-semibold text-[#141618] dark:text-[#F2F3F5]">
            Fix by app
          </h2>
          <p className="text-[13px] text-[#646973] dark:text-[#8E95A2]">
            EMUI 12 pauses background push to save battery. Apply these once on your Nova Y70.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {APP_NOTIFICATION_GUIDES.map((guide) => (
            <article
              key={guide.id}
              className="rounded-[22px] bg-white dark:bg-[#24262B] p-4.5 space-y-3 shadow-[0_1px_2px_rgba(17,20,24,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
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
                  <h3 className="font-display text-[15px] font-semibold text-[#141618] dark:text-[#F2F3F5] truncate leading-tight">
                    {guide.name}
                  </h3>
                  <p className="mt-0.5 text-[12px] text-[#646973] dark:text-[#8E95A2] truncate">
                    {guide.pushSource} · {guide.batteryMode}
                  </p>
                </div>
              </div>
              <p className="text-[12.5px] leading-relaxed text-[#525761] dark:text-[#B8BFCA]">
                {guide.fix}
              </p>
            </article>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Permission, Reminder Composer, Quiet Hours */}
        <div className="lg:col-span-5 space-y-4">
          <section className="rounded-3xl bg-white dark:bg-[#24262B] p-5 space-y-3.5 shadow-[0_1px_2px_rgba(17,20,24,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-[16px] font-semibold text-[#141618] dark:text-[#F2F3F5]">
                  Browser alerts
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[#646973] dark:text-[#8E95A2]">
                  {PERMISSION_LABELS[permissionState]}
                </p>
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F2F3F5] dark:bg-[#2E3137] text-[#525761] dark:text-[#A4ABB7]">
                <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
            </div>
            <p className="text-[12.5px] leading-relaxed text-[#646973] dark:text-[#98A0AD]">
              Uses your browser&apos;s built-in alerts with no tracking or push ads. Native app notifications still rely on microG and the EMUI settings above.
            </p>
            <div className="flex flex-wrap gap-2 pt-0.5">
              {permissionState === 'default' && (
                <button
                  type="button"
                  onClick={onRequestPermission}
                  className="h-9.5 rounded-full bg-[#1FB863] hover:bg-[#19A357] px-4.5 text-[13px] font-semibold text-[#07180E] active:scale-[0.97] transition"
                >
                  Allow alerts
                </button>
              )}
              <button
                type="button"
                onClick={onSendTestNotification}
                className="h-9.5 rounded-full bg-[#F2F3F5] dark:bg-[#2F3239] hover:bg-[#E5E7EB] dark:hover:bg-[#383C44] px-4.5 text-[13px] font-medium text-[#141618] dark:text-[#ECEEF1] transition"
              >
                Send test
              </button>
            </div>
          </section>

          <form
            onSubmit={handleSchedule}
            className="rounded-3xl bg-white dark:bg-[#24262B] p-5 space-y-3.5 shadow-[0_1px_2px_rgba(17,20,24,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
            noValidate
          >
            <h2 className="font-display text-[16px] font-semibold text-[#141618] dark:text-[#F2F3F5]">
              Quick reminder
            </h2>

            <div>
              <label htmlFor="rem-app" className="block text-[12px] font-medium text-[#646973] dark:text-[#8E95A2] mb-1.5">
                App
              </label>
              <select
                id="rem-app"
                value={selectedAppId}
                onChange={(e) => setSelectedAppId(e.target.value)}
                className="h-10.5 w-full rounded-xl bg-[#F2F3F5] dark:bg-[#1B1C20] px-3.5 text-sm text-[#141618] dark:text-[#F2F3F5] focus:outline-none focus:ring-2 focus:ring-[#1FB863]/45"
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
              <label htmlFor="rem-title" className="block text-[12px] font-medium text-[#646973] dark:text-[#8E95A2] mb-1.5">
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
                placeholder="Check messages"
                className="h-10.5 w-full rounded-xl bg-[#F2F3F5] dark:bg-[#1B1C20] px-3.5 text-sm text-[#141618] dark:text-[#F2F3F5] placeholder:text-[#737882] dark:placeholder:text-[#707784] focus:outline-none focus:ring-2 focus:ring-[#1FB863]/45"
              />
              {formError && (
                <p className="mt-1 text-xs text-[#B91C1C] dark:text-[#F87171]">{formError}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="rem-body" className="block text-[12px] font-medium text-[#646973] dark:text-[#8E95A2] mb-1.5">
                  Note
                </label>
                <input
                  id="rem-body"
                  type="text"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Optional"
                  className="h-10.5 w-full rounded-xl bg-[#F2F3F5] dark:bg-[#1B1C20] px-3.5 text-sm text-[#141618] dark:text-[#F2F3F5] placeholder:text-[#737882] dark:placeholder:text-[#707784] focus:outline-none focus:ring-2 focus:ring-[#1FB863]/45"
                />
              </div>
              <div>
                <label htmlFor="rem-delay" className="block text-[12px] font-medium text-[#646973] dark:text-[#8E95A2] mb-1.5">
                  When
                </label>
                <select
                  id="rem-delay"
                  value={delaySec}
                  onChange={(e) => setDelaySec(Number(e.target.value))}
                  className="h-10.5 w-full rounded-xl bg-[#F2F3F5] dark:bg-[#1B1C20] px-3.5 text-sm text-[#141618] dark:text-[#F2F3F5] focus:outline-none focus:ring-2 focus:ring-[#1FB863]/45"
                >
                  <option value={0}>Right now</option>
                  <option value={5}>5 seconds</option>
                  <option value={30}>30 seconds</option>
                  <option value={60}>1 minute</option>
                  <option value={300}>5 minutes</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="h-10.5 w-full rounded-full bg-[#141618] hover:bg-[#262A32] dark:bg-[#F2F3F5] dark:hover:bg-white dark:text-[#141618] text-[13.5px] font-semibold text-white active:scale-[0.98] transition"
            >
              {delaySec === 0 ? 'Send now' : 'Schedule reminder'}
            </button>
          </form>

          <section className="rounded-3xl bg-white dark:bg-[#24262B] p-5 space-y-3.5 shadow-[0_1px_2px_rgba(17,20,24,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-[16px] font-semibold text-[#141618] dark:text-[#F2F3F5]">
                  Quiet hours
                </h2>
                <p className="text-[12.5px] text-[#646973] dark:text-[#8E95A2]">
                  Pause pop-up alerts overnight.
                </p>
              </div>
              <label className="relative inline-flex cursor-pointer items-center shrink-0">
                <input
                  type="checkbox"
                  checked={quietHours.enabled}
                  onChange={(e) =>
                    onUpdateQuietHours({ ...quietHours, enabled: e.target.checked })
                  }
                  className="sr-only peer"
                  aria-label="Enable quiet hours"
                />
                <span className="h-6.5 w-11.5 rounded-full bg-[#D1D5DC] dark:bg-[#3A3E47] peer-checked:bg-[#1FB863] transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:h-5.5 after:w-5.5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-5" />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="qh-start" className="block text-[12px] text-[#646973] dark:text-[#8E95A2] mb-1.5">
                  Start
                </label>
                <input
                  id="qh-start"
                  type="time"
                  value={quietHours.start}
                  onChange={(e) => onUpdateQuietHours({ ...quietHours, start: e.target.value })}
                  className="h-10.5 w-full rounded-xl bg-[#F2F3F5] dark:bg-[#1B1C20] px-3.5 text-sm font-medium tabular-nums text-[#141618] dark:text-[#F2F3F5] focus:outline-none focus:ring-2 focus:ring-[#1FB863]/45"
                />
              </div>
              <div>
                <label htmlFor="qh-end" className="block text-[12px] text-[#646973] dark:text-[#8E95A2] mb-1.5">
                  End
                </label>
                <input
                  id="qh-end"
                  type="time"
                  value={quietHours.end}
                  onChange={(e) => onUpdateQuietHours({ ...quietHours, end: e.target.value })}
                  className="h-10.5 w-full rounded-xl bg-[#F2F3F5] dark:bg-[#1B1C20] px-3.5 text-sm font-medium tabular-nums text-[#141618] dark:text-[#F2F3F5] focus:outline-none focus:ring-2 focus:ring-[#1FB863]/45"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Inbox + EMUI 3-menu summary + Per-app toggles */}
        <div className="lg:col-span-7 space-y-4">
          <section className="rounded-3xl bg-white dark:bg-[#24262B] shadow-[0_1px_2px_rgba(17,20,24,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 border-b border-black/[0.05] dark:border-white/[0.05]">
              <h2 className="font-display text-[16px] font-semibold text-[#141618] dark:text-[#F2F3F5]">
                Inbox
              </h2>
              {notifications.length > 0 && (
                <div className="flex items-center gap-3 text-[12.5px]">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={onMarkAllRead}
                      className="inline-flex items-center gap-1 font-medium text-[#15803D] dark:text-[#34D37B] hover:underline"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      <span>Mark read</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onClearNotifications}
                    className="inline-flex items-center gap-1 text-[#646973] dark:text-[#8E95A2] hover:text-[#141618] dark:hover:text-white"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Clear</span>
                  </button>
                </div>
              )}
            </div>

            {notifications.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-[#737882] dark:text-[#8E95A2]">
                No alerts yet.
              </div>
            ) : (
              <ul className="divide-y divide-black/[0.05] dark:divide-white/[0.05]">
                {notifications.map((n) => (
                  <li key={n.id} className="px-5 py-4 flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onMarkRead(n.id)}
                      className="text-left flex-1 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1FB863] rounded"
                    >
                      <div className="flex flex-wrap items-center gap-x-1.5 text-[12px] text-[#737882] dark:text-[#8E95A2]">
                        <span className="font-semibold text-[#141618] dark:text-[#ECEEF1]">{n.appName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatRelativeTime(n.timestamp)}</span>
                        {!n.read && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-[#15803D] dark:text-[#34D37B]">New</span>
                          </>
                        )}
                      </div>
                      <p className="mt-1 text-[14px] font-medium text-[#141618] dark:text-[#F2F3F5]">
                        {n.title}
                      </p>
                      <p className="mt-0.5 text-[12.5px] leading-relaxed text-[#646973] dark:text-[#98A0AD]">
                        {n.body}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteNotification(n.id)}
                      aria-label={`Dismiss ${n.title}`}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#737882] hover:bg-black/[0.05] dark:hover:bg-white/[0.08]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-3xl bg-white dark:bg-[#24262B] p-5 space-y-2.5 shadow-[0_1px_2px_rgba(17,20,24,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
            <h2 className="font-display text-[16px] font-semibold text-[#141618] dark:text-[#F2F3F5]">
              3 EMUI 12 settings to check once
            </h2>
            <div className="divide-y divide-black/[0.05] dark:divide-white/[0.05] text-[13.5px]">
              <div className="py-3">
                <p className="font-medium text-[#141618] dark:text-[#F2F3F5]">
                  Battery optimization &rarr; Don&apos;t allow
                </p>
                <p className="mt-0.5 text-[12px] text-[#646973] dark:text-[#8E95A2]">
                  Settings › Apps › ⋮ › Special access › Battery optimization
                </p>
              </div>
              <div className="py-3">
                <p className="font-medium text-[#141618] dark:text-[#F2F3F5]">
                  App launch &rarr; Manage manually (all 3 on)
                </p>
                <p className="mt-0.5 text-[12px] text-[#646973] dark:text-[#8E95A2]">
                  Settings › Battery › App launch
                </p>
              </div>
              <div className="py-3">
                <p className="font-medium text-[#141618] dark:text-[#F2F3F5]">
                  Lock microG in Recent Apps &amp; 60s ping
                </p>
                <p className="mt-0.5 text-[12px] text-[#646973] dark:text-[#8E95A2]">
                  Pull down card for padlock · microG › Cloud Messaging › Advanced
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-3xl bg-white dark:bg-[#24262B] p-5 space-y-2.5 shadow-[0_1px_2px_rgba(17,20,24,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
            <h2 className="font-display text-[16px] font-semibold text-[#141618] dark:text-[#F2F3F5]">
              Reminder toggles
            </h2>
            <div className="divide-y divide-black/[0.05] dark:divide-white/[0.05] max-h-72 overflow-y-auto pr-1">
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
                      <span className="text-[13.5px] font-medium text-[#141618] dark:text-[#F2F3F5] truncate">
                        {app.name}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleAppNotify(app.id)}
                      aria-pressed={app.notificationsEnabled}
                      className={`h-8 rounded-full px-3.5 text-[12px] font-medium transition shrink-0 ${
                        app.notificationsEnabled
                          ? 'bg-[#1FB863] text-[#07180E]'
                          : 'bg-[#F2F3F5] dark:bg-[#2F3239] text-[#646973] dark:text-[#8E95A2]'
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
