// Pure rules for streaks and which day is open. No imports, so the tests can run with plain Node.

/** Day number -> the local date it was first read, as YYYY-MM-DD. */
export type ReadLog = Record<number, string>;

export function dateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function fromKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d, 12); // noon avoids daylight-saving edges
}

export function addDays(key: string, n: number): string {
  const d = fromKey(key);
  d.setDate(d.getDate() + n);
  return dateKey(d);
}

/** 0 = Monday ... 6 = Sunday */
export function weekdayIndex(key: string): number {
  return (fromKey(key).getDay() + 6) % 7;
}

export function weekStart(key: string): string {
  return addDays(key, -weekdayIndex(key));
}

/**
 * The reading streak, counted in calendar days.
 * Not having read yet today does not break it.
 * One missed day a week (Monday to Sunday) is a free "rest day" and keeps the streak safe.
 */
export function computeStreak(log: ReadLog, today: string): { current: number; restDays: string[] } {
  const dates = new Set(Object.values(log));
  let cursor = dates.has(today) ? today : addDays(today, -1);
  let current = 0;
  const restDays: string[] = [];
  const usedWeeks = new Set<string>();
  // A safe upper bound: never walk back further than there are reads plus rest days.
  for (let guard = 0; guard < 2000; guard++) {
    if (dates.has(cursor)) {
      current++;
      cursor = addDays(cursor, -1);
      continue;
    }
    const wk = weekStart(cursor);
    const before = addDays(cursor, -1);
    if (current > 0 || cursor === addDays(today, -1)) {
      if (!usedWeeks.has(wk) && dates.has(before)) {
        usedWeeks.add(wk);
        restDays.push(cursor);
        cursor = before;
        continue;
      }
    }
    break;
  }
  return { current, restDays };
}

/** The first day not yet read. */
export function firstUnread(log: ReadLog): number {
  let n = 1;
  while (log[n]) n++;
  return n;
}

/**
 * A day opens as soon as the day before it is read, so a reader can go on whenever they like.
 * Days already read stay open to read again. (`today` is kept so callers need not change.)
 */
export function isUnlocked(day: number, log: ReadLog, _today: string, unlockAll = false): boolean {
  if (unlockAll || day <= 1 || log[day]) return true;
  return !!log[day - 1];
}

export type TodayPlan =
  | { kind: 'read'; day: number } // a new day to read
  | { kind: 'doneToday'; day: number; next: number } // read a day today; the next is open if they want more
  | { kind: 'finished'; lastDay: number }; // every written day is read

export function planToday(log: ReadLog, today: string, writtenDays: number, unlockAll = false): TodayPlan {
  const n = firstUnread(log);
  if (n > writtenDays) return { kind: 'finished', lastDay: writtenDays };
  // Keep today's screen on the part just read, with a button to go on, instead of jumping ahead.
  if (!unlockAll && n > 1 && log[n - 1] === today) return { kind: 'doneToday', day: n - 1, next: n };
  return { kind: 'read', day: n };
}

/** Joins two logs, keeping the earliest date for each day. */
export function mergeLogs(a: ReadLog, b: ReadLog): ReadLog {
  const out: ReadLog = { ...a };
  for (const [k, v] of Object.entries(b)) {
    const day = Number(k);
    if (!out[day] || v < out[day]) out[day] = v;
  }
  return out;
}
