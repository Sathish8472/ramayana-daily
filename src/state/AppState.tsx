import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { episodes, FREE_DAYS, getEpisode, UNLOCK_ALL } from '@/content';
import { computeStreak, dateKey, mergeLogs, planToday, type ReadLog } from '@/lib/journey-logic';
import { identifyPurchaser, hasPremium, initPurchases, purchasesAvailable } from '@/lib/purchases';
import { defaultReminder, type ReminderSettings } from '@/lib/reminder-types';
import { scheduleReminders } from '@/lib/reminders';
import { loadJSON, saveJSON } from '@/lib/storage';
import type { StoryFontId, ThemeName } from '@/theme';
import { fetchPremiumFlag, fetchReadLog, pushReadLog, supabase } from '@/lib/supabase';

type Settings = {
  onboarded: boolean;
  textSize: number;
  bestStreak: number;
  reminder: ReminderSettings;
  theme?: ThemeName; // missing in settings saved before night mode, which means 'light'
  storyFont?: StoryFontId; // missing means 'A' (Noto Serif)
};

const defaultSettings: Settings = { onboarded: false, textSize: 0, bestStreak: 0, reminder: defaultReminder, theme: 'light', storyFont: 'A' };

const PROGRESS_KEY = 'rd.progress.v1';
const SETTINGS_KEY = 'rd.settings.v1';

type User = { id: string; email: string | null };

type AppState = {
  loaded: boolean;
  today: string;
  log: ReadLog;
  settings: Settings;
  streak: number;
  user: User | null;
  premium: boolean;
  markRead: (day: number) => void;
  setTextSize: (i: number) => void;
  setTheme: (t: ThemeName) => void;
  setStoryFont: (f: StoryFontId) => void;
  saveReminder: (r: ReminderSettings) => Promise<boolean>;
  finishOnboarding: (r: ReminderSettings) => Promise<void>;
  setPremium: (v: boolean) => void;
  signOut: () => Promise<void>;
};

const Ctx = createContext<AppState | null>(null);

export function useApp(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp must be used inside AppProvider');
  return v;
}

/** The line the reminder shows, naming the next day to read. */
function reminderLine(log: ReadLog, today: string): string {
  const plan = planToday(log, today, episodes.length, UNLOCK_ALL);
  const day = plan.kind === 'read' ? plan.day : plan.kind === 'doneToday' ? plan.next : null;
  const e = day ? getEpisode(day) : undefined;
  return e ? `Day ${e.day} is ready: ${e.title}` : 'Five quiet minutes with Rama.';
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [loaded, setLoaded] = useState(false);
  const [log, setLog] = useState<ReadLog>({});
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [user, setUser] = useState<User | null>(null);
  const [premium, setPremium] = useState(false);
  const [today, setToday] = useState(() => dateKey(new Date()));
  const logRef = useRef(log);
  const setLogBoth = useCallback((next: ReadLog) => {
    logRef.current = next;
    setLog(next);
  }, []);

  // The date can change while the app stays open overnight.
  useEffect(() => {
    const t = setInterval(() => setToday(dateKey(new Date())), 60_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    (async () => {
      const [p, s] = await Promise.all([
        loadJSON<{ log: ReadLog }>(PROGRESS_KEY, { log: {} }),
        loadJSON<Settings>(SETTINGS_KEY, defaultSettings),
      ]);
      setLogBoth(p.log);
      setSettings({ ...defaultSettings, ...s });
      setLoaded(true);
      await initPurchases();
      if (purchasesAvailable) setPremium(await hasPremium());
    })();
  }, [setLogBoth]);

  // Accounts: when someone signs in, join the progress on this device with what is saved online.
  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user ? { id: session.user.id, email: session.user.email ?? null } : null;
      setUser(u);
      // Run outside the auth callback, as Supabase recommends.
      setTimeout(async () => {
        await identifyPurchaser(u?.id ?? null);
        if (!u) return;
        const remote = await fetchReadLog(u.id);
        const merged = mergeLogs(logRef.current, remote);
        setLogBoth(merged);
        saveJSON(PROGRESS_KEY, { log: merged });
        await pushReadLog(u.id, merged);
        if (purchasesAvailable) setPremium(await hasPremium());
        else setPremium(await fetchPremiumFlag(u.id));
      }, 0);
    });
    return () => data.subscription.unsubscribe();
  }, [setLogBoth]);

  const streak = useMemo(() => computeStreak(log, today).current, [log, today]);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((s) => {
      const next = { ...s, ...patch };
      saveJSON(SETTINGS_KEY, next);
      return next;
    });
  }, []);

  const markRead = useCallback(
    (day: number) => {
      if (logRef.current[day]) return;
      if (day > FREE_DAYS && !premium) return;
      const next = { ...logRef.current, [day]: today };
      setLogBoth(next);
      saveJSON(PROGRESS_KEY, { log: next });
      const s = computeStreak(next, today).current;
      setSettings((cur) => {
        if (s <= cur.bestStreak) return cur;
        const updated = { ...cur, bestStreak: s };
        saveJSON(SETTINGS_KEY, updated);
        return updated;
      });
      if (user) pushReadLog(user.id, { [day]: today });
      // Refresh the reminder so it names the next day.
      if (settings.reminder.enabled) scheduleReminders(settings.reminder, reminderLine(next, today));
    },
    [premium, today, user, settings.reminder, setLogBoth],
  );

  const saveReminder = useCallback(
    async (r: ReminderSettings) => {
      const ok = await scheduleReminders(r, reminderLine(logRef.current, today));
      updateSettings({ reminder: ok ? r : { ...r, enabled: false } });
      return ok;
    },
    [today, updateSettings],
  );

  const finishOnboarding = useCallback(
    async (r: ReminderSettings) => {
      if (r.enabled) await saveReminder(r);
      updateSettings({ onboarded: true });
    },
    [saveReminder, updateSettings],
  );

  const signOut = useCallback(async () => {
    await supabase?.auth.signOut();
  }, []);

  const value: AppState = {
    loaded,
    today,
    log,
    settings,
    streak,
    user,
    premium,
    markRead,
    setTextSize: (i) => updateSettings({ textSize: i }),
    setTheme: (t) => updateSettings({ theme: t }),
    setStoryFont: (f) => updateSettings({ storyFont: f }),
    saveReminder,
    finishOnboarding,
    setPremium,
    signOut,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
