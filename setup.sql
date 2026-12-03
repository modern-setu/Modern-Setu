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
create policy "profiles read" on profiles for select to anon, authenticated using (is_public or auth.uid() = id);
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

-- Security fix: username se email nikalne wala function hata diya (email leak hota tha).
drop function if exists get_email_by_username(text);

-- Username hamesha unique rahe (A/a same maane jayenge)
create unique index if not exists profiles_username_lower_idx on profiles (lower(username));

-- ===== PROFILE FEATURE =====
alter table profiles add column if not exists bio text check (char_length(bio) <= 300);
alter table profiles add column if not exists avatar_url text;
alter table profiles add column if not exists links text[] default '{}';
alter table profiles add column if not exists is_public boolean default false;

-- Signup ke liye: username free hai ya nahi (private profiles ke liye bhi sahi chalta hai)
create or replace function username_available(u text) returns boolean
language sql security definer set search_path = public as $$
  select not exists (select 1 from public.profiles where lower(username) = lower(u)); $$;
grant execute on function username_available(text) to anon, authenticated;

-- Connect / follow
create table if not exists follows (
  follower uuid not null default auth.uid() references auth.users on delete cascade,
  following uuid not null references auth.users on delete cascade,
  created_at timestamptz default now(),
  primary key (follower, following), check (follower <> following)
);
alter table follows enable row level security;
drop policy if exists "follows read" on follows;
drop policy if exists "follows insert" on follows;
drop policy if exists "follows delete" on follows;
create policy "follows read" on follows for select to authenticated using (follower = auth.uid() or following = auth.uid());
create policy "follows insert" on follows for insert to authenticated with check (follower = auth.uid());
create policy "follows delete" on follows for delete to authenticated using (follower = auth.uid());

-- Profile photo storage
insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true) on conflict (id) do nothing;
drop policy if exists "avatars read" on storage.objects;
drop policy if exists "avatars write own" on storage.objects;
drop policy if exists "avatars update own" on storage.objects;
drop policy if exists "avatars delete own" on storage.objects;
create policy "avatars read" on storage.objects for select using (bucket_id = 'avatars');
create policy "avatars write own" on storage.objects for insert to authenticated with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars update own" on storage.objects for update to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars delete own" on storage.objects for delete to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- ===== GOALS v2: Today + reset + history =====
alter table goals drop constraint if exists goals_kind_check;
alter table goals add constraint goals_kind_check check (kind in ('today','daily','weekly','monthly','yearly','lifetime'));
alter table goals add column if not exists for_date date;
alter table goals add column if not exists archived_at timestamptz;

create table if not exists goal_logs (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null references goals on delete cascade,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  period_key text not null,
  done_on date not null default current_date,
  unique (goal_id, period_key)
);
alter table goal_logs enable row level security;
drop policy if exists "logs own" on goal_logs;
create policy "logs own" on goal_logs for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ===== Contact / feedback =====
create table if not exists feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid default auth.uid(),
  name text, email text,
  message text not null check (char_length(message) between 5 and 1000),
  created_at timestamptz default now()
);
alter table feedback enable row level security;
drop policy if exists "feedback insert" on feedback;
create policy "feedback insert" on feedback for insert to anon, authenticated with check (true);

-- ===== NOTES + ONLINE TESTS =====
create table if not exists notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null default 'Untitled', subject text, body text default '',
  updated_at timestamptz default now()
);
alter table notes enable row level security;
drop policy if exists "notes own" on notes;
create policy "notes own" on notes for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists tests (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  owner_name text, title text not null, minutes int not null default 10 check (minutes between 1 and 300),
  questions jsonb not null, is_public boolean default false, created_at timestamptz default now()
);
alter table tests enable row level security;
drop policy if exists "tests read" on tests; drop policy if exists "tests insert" on tests;
drop policy if exists "tests update" on tests; drop policy if exists "tests delete" on tests;
create policy "tests read" on tests for select to authenticated using (is_public or owner = auth.uid());
create policy "tests insert" on tests for insert to authenticated with check (owner = auth.uid() and (not is_public or exists (select 1 from profiles where id = auth.uid() and role = 'teacher')));
create policy "tests update" on tests for update to authenticated using (owner = auth.uid());
create policy "tests delete" on tests for delete to authenticated using (owner = auth.uid());

create table if not exists test_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  test_id uuid references tests on delete set null, test_title text,
  score int not null, total int not null, taken_at timestamptz default now()
);
alter table test_attempts enable row level security;
drop policy if exists "attempts own" on test_attempts;
create policy "attempts own" on test_attempts for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ===== Notes v2 + Tests v2 =====
alter table notes add column if not exists pinned boolean default false;
alter table notes add column if not exists color text;
alter table test_attempts alter column score type numeric;

-- ===== Study stream (NEET, JEE, B.Tech ...) =====
alter table profiles add column if not exists stream text;
alter table notes add column if not exists stream text;
