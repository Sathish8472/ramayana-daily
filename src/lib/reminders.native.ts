// Daily reminders that run on the phone itself. No server is needed.
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import type { ReminderSettings } from './reminder-types';

export const remindersSupported = true;

const CHANNEL = 'daily-reminder';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

async function ensurePermission(): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Daily reminder',
      importance: AndroidImportance.DEFAULT,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

/**
 * Replaces any earlier reminders with the reader's chosen time and days.
 * Returns false if the reader said no to notifications.
 */
export async function scheduleReminders(r: ReminderSettings, nextLine: string): Promise<boolean> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!r.enabled || !r.days.some(Boolean)) return true;
  if (!(await ensurePermission())) return false;

  const content = { title: 'Ramayana Daily', body: nextLine };
  if (r.days.every(Boolean)) {
    await Notifications.scheduleNotificationAsync({
      content,
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: r.hour, minute: r.minute, channelId: CHANNEL },
    });
    return true;
  }
  for (let i = 0; i < 7; i++) {
    if (!r.days[i]) continue;
    // Our week starts on Monday (0). Expo counts 1 = Sunday ... 7 = Saturday.
    const weekday = ((i + 1) % 7) + 1;
    await Notifications.scheduleNotificationAsync({
      content,
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        weekday,
        hour: r.hour,
        minute: r.minute,
        channelId: CHANNEL,
      },
    });
  }
  return true;
}
