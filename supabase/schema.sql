-- Ramayana Daily database.
-- Paste all of this into Supabase > SQL Editor > New query, then press Run.
-- Safe to run more than once.
--
-- It works whether or not "Grant API access to new tables automatically" and
-- "Enable RLS on new tables automatically" were ticked when the project was made:
-- it turns on row level security and gives the access the app needs by itself.

-- Which days each reader has read, and on which date.
create table if not exists public.reading_log (
  user_id uuid not null references auth.users (id) on delete cascade,
  day int not null check (day between 1 and 400),
  read_on date not null,
  created_at timestamptz not null default now(),
  primary key (user_id, day)
);

-- One row per reader. is_premium lets the website open paid days for someone who subscribed in the app.
-- Only the server (a RevenueCat webhook, added later) may change is_premium; readers can only read it.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  is_premium boolean not null default false,
  created_at timestamptz not null default now()
);

-- Row level security: each signed-in reader can only see and add their own rows.
alter table public.reading_log enable row level security;
alter table public.profiles enable row level security;

drop policy if exists "Readers see their own log" on public.reading_log;
create policy "Readers see their own log" on public.reading_log
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Readers add to their own log" on public.reading_log;
create policy "Readers add to their own log" on public.reading_log
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "Readers see their own profile" on public.profiles;
create policy "Readers see their own profile" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);

-- API access. New projects no longer grant this automatically, so it is given here.
-- Signed-out visitors (anon) get nothing. Signed-in readers get only what the app uses.
revoke all on public.reading_log from anon, authenticated;
revoke all on public.profiles from anon, authenticated;
grant usage on schema public to authenticated;
grant select, insert on public.reading_log to authenticated;
grant select on public.profiles to authenticated;

-- Make a profile row for every new account.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end;
$$;

-- Only the trigger below should run this function, not the API.
revoke execute on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Lets a signed-in reader delete their own account from the app (Google Play requires this).
-- Their reading_log and profiles rows are removed with it, through "on delete cascade".
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
