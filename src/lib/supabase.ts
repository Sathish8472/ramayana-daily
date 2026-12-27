import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import type { ReadLog } from './journey-logic';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY;

/** Null until the Supabase keys are added to .env. The app still works, saving progress on the device only. */
export const supabase: SupabaseClient | null =
  url && key
    ? createClient(url, key, {
        auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
      })
    : null;

export async function sendSignInCode(email: string): Promise<string | null> {
  if (!supabase) return 'Accounts are not switched on yet.';
  const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
  return error ? error.message : null;
}

export async function verifySignInCode(email: string, token: string): Promise<string | null> {
  if (!supabase) return 'Accounts are not switched on yet.';
  const { error } = await supabase.auth.verifyOtp({ email, token, type: 'email' });
  return error ? error.message : null;
}

export async function fetchReadLog(userId: string): Promise<ReadLog> {
  if (!supabase) return {};
  const { data, error } = await supabase.from('reading_log').select('day, read_on').eq('user_id', userId);
  if (error || !data) return {};
  const log: ReadLog = {};
  for (const row of data as { day: number; read_on: string }[]) log[row.day] = row.read_on;
  return log;
}

export async function pushReadLog(userId: string, log: ReadLog): Promise<void> {
  if (!supabase) return;
  const rows = Object.entries(log).map(([day, read_on]) => ({ user_id: userId, day: Number(day), read_on }));
  if (rows.length === 0) return;
  await supabase.from('reading_log').upsert(rows, { onConflict: 'user_id,day', ignoreDuplicates: true });
}

/** Deletes the signed-in reader's account and everything saved online for it. Returns false if it did not work. */
export async function deleteAccount(): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.rpc('delete_my_account');
  if (error) return false;
  // The account is already gone from the server, so only forget the session on this device.
  await supabase.auth.signOut({ scope: 'local' });
  return true;
}

/** On the website, the subscription bought in the Android app is read from the profile. */
export async function fetchPremiumFlag(userId: string): Promise<boolean> {
  if (!supabase) return false;
  const { data } = await supabase.from('profiles').select('is_premium').eq('id', userId).maybeSingle();
  return !!data?.is_premium;
}
