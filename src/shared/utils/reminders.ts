import { requireOptionalNativeModule } from 'expo';
import type * as NotificationsType from 'expo-notifications';
import { Platform } from 'react-native';

import type { RecurringRule } from '@/features/transactions/api/recurringRepo';
import { formatMoney } from '@/shared/utils/money';

const DAILY_CHANNEL_ID = 'daily-reminder';
const DAILY_NOTIFICATION_ID = 'daily-reminder';
const RECURRING_CHANNEL_ID = 'recurring-reminders';
const RECURRING_PREFIX = 'recurring-';

/**
 * Lazily loads `expo-notifications` only when its native emitter is linked in
 * the current app binary, preventing crashes on un-rebuilt dev clients.
 */
export function getNotifications(): typeof NotificationsType | null {
  if (!requireOptionalNativeModule('ExpoNotificationsEmitter')) {
    return null;
  }
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require('expo-notifications') as typeof NotificationsType;
}

export function parseTimeHHMM(hhmm: string): { hour: number; minute: number } {
  const [h = 21, m = 0] = hhmm.split(':').map(Number);
  return h >= 0 && h < 24 && m >= 0 && m < 60 ? { hour: h, minute: m } : { hour: 21, minute: 0 };
}

export function formatTimeHHMM(date: Date): string {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

export function formatDisplayTime(hhmm: string): string {
  const { hour, minute } = parseTimeHHMM(hhmm);
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

export async function enableDailyReminder(
  hour: number,
  minute: number,
): Promise<'enabled' | 'denied' | 'unavailable'> {
  const Notifications = getNotifications();
  if (!Notifications) return 'unavailable';

  const { granted } = await Notifications.requestPermissionsAsync();
  if (!granted) return 'denied';

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(DAILY_CHANNEL_ID, {
      name: 'Daily reminder',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  await Notifications.cancelScheduledNotificationAsync(DAILY_NOTIFICATION_ID);
  await Notifications.scheduleNotificationAsync({
    identifier: DAILY_NOTIFICATION_ID,
    content: {
      title: "Log today's spending",
      body: 'Take a few seconds to add what you spent today.',
      data: { url: '/transaction/new' },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: DAILY_CHANNEL_ID,
    },
  });
  return 'enabled';
}

export async function disableDailyReminder(): Promise<void> {
  const Notifications = getNotifications();
  if (!Notifications) return;
  await Notifications.cancelScheduledNotificationAsync(DAILY_NOTIFICATION_ID);
}

export async function syncDailyReminderIfNeeded(
  enabled: boolean,
  hhmm: string,
): Promise<void> {
  if (!enabled) return;
  const Notifications = getNotifications();
  if (!Notifications) return;
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  if (scheduled.some((n) => n.identifier === DAILY_NOTIFICATION_ID)) return;
  const { hour, minute } = parseTimeHHMM(hhmm);
  await enableDailyReminder(hour, minute);
}

export async function syncRecurringNotifications(rules: RecurringRule[]): Promise<void> {
  const Notifications = getNotifications();
  if (!Notifications) return;

  const existing = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    existing
      .filter((n) => n.identifier.startsWith(RECURRING_PREFIX))
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
  );

  const activeRules = rules.filter((r) => r.isActive);
  if (activeRules.length === 0) return;

  const perms = await Notifications.getPermissionsAsync();
  if (!perms.granted) {
    const requested = await Notifications.requestPermissionsAsync();
    if (!requested.granted) return;
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(RECURRING_CHANNEL_ID, {
      name: 'Subscriptions & Installments',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  const now = Date.now();

  for (const rule of activeRules) {
    const name = rule.note || rule.categoryName || rule.accountName;
    const amount = formatMoney(rule.amountMinor, rule.currencyCode, rule.currencyDecimals);
    const isInstallment = rule.totalPayments !== null;
    const nextPaymentNum = rule.paidCount + 1;
    const url = `/settings/recurring/${rule.id}`;

    const dueDate = new Date(rule.nextRunAt);
    dueDate.setHours(9, 0, 0, 0);
    const eveDate = new Date(dueDate);
    eveDate.setDate(eveDate.getDate() - 1);

    const schedules: { id: string; date: Date; title: string; body: string }[] = [
      {
        id: `${RECURRING_PREFIX}${rule.id}-eve`,
        date: eveDate,
        title: isInstallment ? 'Installment due tomorrow' : 'Subscription renews tomorrow',
        body: isInstallment
          ? `${name} payment ${nextPaymentNum}/${rule.totalPayments} (${amount}) is due tomorrow.`
          : `${name} (${amount}) will be charged to ${rule.accountName} tomorrow.`,
      },
      {
        id: `${RECURRING_PREFIX}${rule.id}-due`,
        date: dueDate,
        title: isInstallment ? 'Installment due today' : 'Subscription due today',
        body: isInstallment
          ? `${name} payment ${nextPaymentNum}/${rule.totalPayments} (${amount}) is due today.`
          : `${name} (${amount}) is scheduled for today.`,
      },
    ];

    for (const item of schedules) {
      if (item.date.getTime() <= now) continue;
      await Notifications.scheduleNotificationAsync({
        identifier: item.id,
        content: {
          title: item.title,
          body: item.body,
          data: { url },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: item.date,
          channelId: RECURRING_CHANNEL_ID,
        },
      });
    }
  }
}
