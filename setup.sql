-- Supabase > SQL Editor me ye poora ek baar paste karke Run karo.
create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text, username text unique,
  role text default 'student', created_at timestamptz default now()
);
alter table profiles add column if not exists role text default 'student';
alter table profiles enable row level security;
drop policy if exists "profiles read" on profiles;
drop policy if exists "profiles insert own" on profiles;
drop policy if exists "profiles update own" on profiles;
create policy "profiles read" on profiles for select to authenticated using (true);
create policy "profiles insert own" on profiles for insert to authenticated with check (auth.uid() = id);
create policy "profiles update own" on profiles for update to authenticated using (auth.uid() = id);

create table if not exists goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null,
  kind text not null check (kind in ('daily','weekly','monthly','yearly','lifetime')),
  done boolean default false, created_at timestamptz default now()
);
alter table goals enable row level security;
drop policy if exists "goals own" on goals;
create policy "goals own" on goals for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Username se login ke liye
create or replace function get_email_by_username(u text) returns text
language sql security definer set search_path = public, auth as $$
  select au.email::text from auth.users au join public.profiles p on p.id = au.id
  where lower(p.username) = lower(u) limit 1; $$;
grant execute on function get_email_by_username(text) to anon, authenticated;
