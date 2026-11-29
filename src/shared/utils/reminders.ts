import { requireOptionalNativeModule } from 'expo';
import type * as NotificationsType from 'expo-notifications';
import { Platform } from 'react-native';

const CHANNEL_ID = 'daily-reminder';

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
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Daily reminder',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Log today's spending",
      body: 'Take a few seconds to add what you spent today.',
      data: { url: '/transaction/new' },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: CHANNEL_ID,
    },
  });
  return 'enabled';
}

export async function disableDailyReminder(): Promise<void> {
  const Notifications = getNotifications();
  if (!Notifications) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
}

export async function syncDailyReminderIfNeeded(
  enabled: boolean,
  hhmm: string,
): Promise<void> {
  if (!enabled) return;
  const Notifications = getNotifications();
  if (!Notifications) return;
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  if (scheduled.length > 0) return;
  const { hour, minute } = parseTimeHHMM(hhmm);
  await enableDailyReminder(hour, minute);
}
