export type ReminderSettings = {
  enabled: boolean;
  hour: number;
  minute: number;
  /** Monday first, Sunday last. */
  days: boolean[];
};

export const defaultReminder: ReminderSettings = {
  enabled: false,
  hour: 6,
  minute: 30,
  days: [true, true, true, true, true, true, true],
};

export function formatTime(hour: number, minute: number): string {
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return `${h}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'am' : 'pm'}`;
}
