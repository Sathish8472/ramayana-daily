// Website version: reminders run on the phone, in the Android app. The phone version is reminders.native.ts.
import type { ReminderSettings } from './reminder-types';

export const remindersSupported = false;

export async function scheduleReminders(_r: ReminderSettings, _nextLine: string): Promise<boolean> {
  return false;
}
