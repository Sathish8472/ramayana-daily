-- Ramayana Daily database. Paste this into Supabase > SQL Editor > New query, then press Run.

-- Which days each reader has read, and on which date.
create table if not exists public.reading_log (
  user_id uuid not null references auth.users (id) on delete cascade,
  day int not null check (day between 1 and 400),
  read_on date not null,
  created_at timestamptz not null default now(),
  primary key (user_id, day)
);

alter table public.reading_log enable row level security;

create policy "Readers see their own log" on public.reading_log
  for select using (auth.uid() = user_id);
create policy "Readers add to their own log" on public.reading_log
  for insert with check (auth.uid() = user_id);

-- One row per reader. is_premium lets the website open paid days for someone who subscribed in the app.
-- Only the server (a RevenueCat webhook, added later) may change is_premium; readers can only read it.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  is_premium boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Readers see their own profile" on public.profiles
  for select using (auth.uid() = id);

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

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
