-- =====================================================================
-- MODERN SETU - complete, secure database setup. Safe to run many times.
-- Supabase > SQL Editor > paste this whole file > Run.
-- =====================================================================

-- ---------- PROFILES ----------
create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text, username text,
  role text default 'student', created_at timestamptz default now()
);
alter table profiles add column if not exists role text default 'student';
alter table profiles add column if not exists bio text;
alter table profiles add column if not exists avatar_url text;
alter table profiles add column if not exists links text[] default '{}';
alter table profiles add column if not exists is_public boolean default false;
alter table profiles add column if not exists stream text;
alter table profiles add column if not exists teacher_verified boolean not null default false;

update profiles set role = 'student' where role is null or role not in ('student','teacher');
update profiles set is_public = false where is_public is null;
alter table profiles alter column is_public set default false;
alter table profiles alter column is_public set not null;

alter table profiles drop constraint if exists profiles_role_chk;
alter table profiles add constraint profiles_role_chk check (role in ('student','teacher'));
alter table profiles drop constraint if exists profiles_username_chk;
alter table profiles add constraint profiles_username_chk check (username ~ '^[a-z0-9_]{3,20}$') not valid;
alter table profiles drop constraint if exists profiles_name_chk;
alter table profiles add constraint profiles_name_chk check (char_length(full_name) <= 60) not valid;
alter table profiles drop constraint if exists profiles_bio_chk;
alter table profiles add constraint profiles_bio_chk check (char_length(bio) <= 300) not valid;
alter table profiles drop constraint if exists profiles_links_chk;
alter table profiles add constraint profiles_links_chk check (cardinality(links) <= 3) not valid;
alter table profiles drop constraint if exists profiles_stream_chk;
alter table profiles add constraint profiles_stream_chk check (char_length(stream) <= 30) not valid;
alter table profiles drop constraint if exists profiles_avatar_chk;
alter table profiles add constraint profiles_avatar_chk check (avatar_url is null or avatar_url like 'https://awfgunaujjkmufawnoxo.supabase.co/storage/v1/object/public/avatars/%') not valid;

create unique index if not exists profiles_username_lower_idx on profiles (lower(username));

alter table profiles enable row level security;
drop policy if exists "profiles read" on profiles;
drop policy if exists "profiles insert own" on profiles;
drop policy if exists "profiles update own" on profiles;
create policy "profiles read" on profiles for select to anon, authenticated using (is_public or auth.uid() = id);
create policy "profiles insert own" on profiles for insert to authenticated with check (auth.uid() = id);
create policy "profiles update own" on profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- App users can NEVER change their own role, username or teacher_verified.
-- (You, in the SQL Editor, can: see "make a teacher" at the bottom.)
create or replace function profiles_guard() returns trigger language plpgsql as $$
begin
  if auth.uid() is not null then
    if tg_op = 'INSERT' then
      new.teacher_verified := false;
      new.created_at := now();
    else
      new.id := old.id; new.role := old.role; new.username := old.username;
      new.teacher_verified := old.teacher_verified; new.created_at := old.created_at;
    end if;
  end if;
  if new.username is not null then new.username := lower(new.username); end if;
  return new;
end $$;
drop trigger if exists profiles_guard_trg on profiles;
create trigger profiles_guard_trg before insert or update on profiles for each row execute function profiles_guard();

create or replace function username_available(u text) returns boolean
language sql security definer set search_path = public as $$
  select lower(u) ~ '^[a-z0-9_]{3,20}$' and not exists (select 1 from public.profiles where lower(username) = lower(u)); $$;
revoke all on function username_available(text) from public;
grant execute on function username_available(text) to anon, authenticated;

create or replace function is_verified_teacher() returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and teacher_verified); $$;
revoke all on function is_verified_teacher() from public, anon;
grant execute on function is_verified_teacher() to authenticated;

-- ---------- GOALS ----------
create table if not exists goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null,
  kind text not null,
  done boolean default false, created_at timestamptz default now()
);
alter table goals add column if not exists for_date date;
alter table goals add column if not exists archived_at timestamptz;
alter table goals drop constraint if exists goals_kind_check;
alter table goals add constraint goals_kind_check check (kind in ('today','daily','weekly','monthly','yearly','lifetime'));
alter table goals drop constraint if exists goals_title_chk;
alter table goals add constraint goals_title_chk check (char_length(title) between 1 and 120) not valid;
alter table goals enable row level security;
drop policy if exists "goals own" on goals;
create policy "goals own" on goals for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists goal_logs (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null references goals on delete cascade,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  period_key text not null,
  done_on date not null default current_date,
  unique (goal_id, period_key)
);
alter table goal_logs drop constraint if exists goal_logs_date_chk;
alter table goal_logs add constraint goal_logs_date_chk check (done_on <= current_date + 1) not valid;
alter table goal_logs enable row level security;
drop policy if exists "logs own" on goal_logs;
create policy "logs own" on goal_logs for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id and exists (select 1 from goals g where g.id = goal_id and g.user_id = auth.uid()));

-- ---------- FOLLOWS ----------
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
create policy "follows insert" on follows for insert to authenticated
  with check (follower = auth.uid() and exists (select 1 from profiles p where p.id = following and p.is_public));
create policy "follows delete" on follows for delete to authenticated using (follower = auth.uid());

-- follower / following numbers for any public profile (or your own)
create or replace function follow_counts(p_user uuid) returns jsonb
language sql security definer stable set search_path = public as $$
  select jsonb_build_object(
    'followers', (select count(*) from public.follows where following = p_user),
    'following', (select count(*) from public.follows where follower = p_user))
  where exists (select 1 from public.profiles where id = p_user and (is_public or id = auth.uid())); $$;
revoke all on function follow_counts(uuid) from public;
grant execute on function follow_counts(uuid) to anon, authenticated;

-- ---------- AVATAR STORAGE (public files, 1 MB, JPEG only, own folder only) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 1048576, array['image/jpeg'])
on conflict (id) do update set public = true, file_size_limit = 1048576, allowed_mime_types = array['image/jpeg'];
drop policy if exists "avatars read" on storage.objects;
drop policy if exists "avatars read own" on storage.objects;
drop policy if exists "avatars write own" on storage.objects;
drop policy if exists "avatars update own" on storage.objects;
drop policy if exists "avatars delete own" on storage.objects;
-- Public bucket URLs work without a read policy, so nobody can LIST all photos. Owners need read for upsert.
create policy "avatars read own" on storage.objects for select to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars write own" on storage.objects for insert to authenticated with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars update own" on storage.objects for update to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars delete own" on storage.objects for delete to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- ---------- CONTACT / FEEDBACK ----------
create table if not exists feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid, name text, email text,
  message text not null check (char_length(message) between 5 and 1000),
  created_at timestamptz default now()
);
alter table feedback drop constraint if exists feedback_len_chk;
alter table feedback add constraint feedback_len_chk check (char_length(name) <= 60 and char_length(email) <= 100) not valid;
alter table feedback enable row level security;
drop policy if exists "feedback insert" on feedback;
create policy "feedback insert" on feedback for insert to anon, authenticated with check (true);
-- user_id cannot be faked, and at most 30 messages per 10 minutes in total (anti-flood)
create or replace function feedback_guard() returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.user_id := auth.uid(); new.created_at := now();
  if (select count(*) from public.feedback where created_at > now() - interval '10 minutes') >= 30 then
    raise exception 'Too many messages right now. Please try again in a few minutes.';
  end if;
  return new;
end $$;
drop trigger if exists feedback_guard_trg on feedback;
create trigger feedback_guard_trg before insert on feedback for each row execute function feedback_guard();

-- ---------- NOTES ----------
create table if not exists notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null default 'Untitled', subject text, body text default '',
  updated_at timestamptz default now()
);
alter table notes add column if not exists pinned boolean default false;
alter table notes add column if not exists color text;
alter table notes add column if not exists stream text;
alter table notes drop constraint if exists notes_len_chk;
alter table notes add constraint notes_len_chk check (char_length(title) <= 120 and char_length(subject) <= 40 and char_length(body) <= 100000 and char_length(stream) <= 30 and (color is null or color in ('y','g','b','p','v'))) not valid;
alter table notes enable row level security;
drop policy if exists "notes own" on notes;
create policy "notes own" on notes for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create or replace function touch_updated_at() returns trigger language plpgsql as $$ begin new.updated_at := now(); return new; end $$;
drop trigger if exists notes_touch on notes;
create trigger notes_touch before update on notes for each row execute function touch_updated_at();

-- ---------- TESTS (answer key is hidden from the browser) ----------
create table if not exists tests (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  owner_name text, title text not null, minutes int not null default 10 check (minutes between 1 and 300),
  questions jsonb not null, is_public boolean default false, created_at timestamptz default now()
);
alter table tests add column if not exists answer_key int[];
-- move answers of older tests out of "questions" into the hidden "answer_key"
update tests set answer_key = (select array_agg((e->>'a')::int order by ord) from jsonb_array_elements(questions) with ordinality as x(e, ord))
  where answer_key is null and jsonb_typeof(questions) = 'array';
update tests set questions = (select jsonb_agg(e - 'a' order by ord) from jsonb_array_elements(questions) with ordinality as x(e, ord))
  where jsonb_typeof(questions) = 'array';
alter table tests drop constraint if exists tests_shape_chk;
alter table tests add constraint tests_shape_chk check (
  jsonb_typeof(questions) = 'array' and jsonb_array_length(questions) between 1 and 200
  and char_length(title) <= 100 and (answer_key is null or cardinality(answer_key) = jsonb_array_length(questions))) not valid;

alter table tests enable row level security;
drop policy if exists "tests read" on tests; drop policy if exists "tests insert" on tests;
drop policy if exists "tests update" on tests; drop policy if exists "tests delete" on tests;
create policy "tests read" on tests for select to authenticated using (is_public or owner = auth.uid());
create policy "tests insert" on tests for insert to authenticated with check (owner = auth.uid() and (not is_public or is_verified_teacher()));
create policy "tests update" on tests for update to authenticated using (owner = auth.uid()) with check (owner = auth.uid() and (not is_public or is_verified_teacher()));
create policy "tests delete" on tests for delete to authenticated using (owner = auth.uid());

-- the browser may read everything EXCEPT answer_key
revoke all on tests from anon, authenticated;
grant select (id, owner, owner_name, title, minutes, questions, is_public, created_at) on tests to authenticated;
grant insert (title, minutes, questions, answer_key, is_public) on tests to authenticated;
grant update (title, minutes, is_public) on tests to authenticated;
grant delete on tests to authenticated;

create or replace function tests_guard() returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.owner_name := (select full_name from public.profiles where id = new.owner);
  return new;
end $$;
drop trigger if exists tests_guard_trg on tests;
create trigger tests_guard_trg before insert on tests for each row execute function tests_guard();

create table if not exists test_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  test_id uuid references tests on delete set null, test_title text,
  score numeric not null, total int not null, taken_at timestamptz default now()
);
alter table test_attempts alter column score type numeric;
alter table test_attempts enable row level security;
drop policy if exists "attempts own" on test_attempts;
drop policy if exists "attempts read" on test_attempts; drop policy if exists "attempts insert" on test_attempts; drop policy if exists "attempts delete" on test_attempts;
create policy "attempts read" on test_attempts for select to authenticated using (auth.uid() = user_id);
-- direct inserts are only for the built-in practice tests; real tests are scored by submit_test() below
create policy "attempts insert" on test_attempts for insert to authenticated
  with check (auth.uid() = user_id and test_id is null and total between 1 and 500 and score between -500 and total);
create policy "attempts delete" on test_attempts for delete to authenticated using (auth.uid() = user_id);

-- Scores a test on the server and returns the right answers ONLY for the questions you answered/skipped.
create or replace function submit_test(p_test uuid, p_picks jsonb, p_neg numeric default 0) returns jsonb
language plpgsql security definer set search_path = public as $$
declare t record; el jsonb; qi int; oi int; k int; ok int := 0; bad int := 0; skip int := 0;
        neg numeric; sc numeric; seen int[] := '{}'; rev jsonb := '[]'::jsonb;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  if jsonb_typeof(p_picks) <> 'array' or jsonb_array_length(p_picks) not between 1 and 200 then raise exception 'Bad answers'; end if;
  select id, title, answer_key, jsonb_array_length(questions) as qn into t
    from tests where id = p_test and (is_public or owner = auth.uid());
  if not found or t.answer_key is null then raise exception 'Test not found'; end if;
  neg := case when p_neg in (0, 0.25, 0.33, 1) then p_neg else 0 end;
  for el in select * from jsonb_array_elements(p_picks) loop
    qi := (el->>'qi')::int; oi := coalesce((el->>'oi')::int, -1);
    if qi is null or qi < 0 or qi >= t.qn or qi = any(seen) then raise exception 'Bad question'; end if;
    seen := seen || qi; k := t.answer_key[qi + 1];
    if oi < 0 then skip := skip + 1; elsif oi = k then ok := ok + 1; else bad := bad + 1; end if;
    rev := rev || jsonb_build_object('qi', qi, 'right', k);
  end loop;
  sc := round(ok - bad * neg, 2);
  insert into test_attempts (user_id, test_id, test_title, score, total) values (auth.uid(), p_test, t.title, sc, ok + bad + skip);
  return jsonb_build_object('score', sc, 'ok', ok, 'bad', bad, 'skip', skip, 'review', rev);
end $$;
revoke all on function submit_test(uuid, jsonb, numeric) from public, anon;
grant execute on function submit_test(uuid, jsonb, numeric) to authenticated;

-- ---------- DELETE MY ACCOUNT (called from the Profile page) ----------
create or replace function delete_my_account() returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  delete from auth.users where id = auth.uid();   -- cascades to every table above
end $$;
revoke all on function delete_my_account() from public, anon;
grant execute on function delete_my_account() to authenticated;

-- ---------- INDEXES ----------
create index if not exists goals_user_idx on goals (user_id, created_at desc);
create index if not exists logs_user_idx on goal_logs (user_id, done_on desc);
create index if not exists notes_user_idx on notes (user_id, updated_at desc);
create index if not exists follows_following_idx on follows (following);
create index if not exists tests_owner_idx on tests (owner);
create index if not exists tests_public_idx on tests (created_at desc) where is_public;
create index if not exists attempts_user_idx on test_attempts (user_id, taken_at desc);
create index if not exists feedback_created_idx on feedback (created_at desc);

-- ---------- OLD FUNCTION (leaked emails) ----------
drop function if exists get_email_by_username(text);

-- =====================================================================
-- HOW TO MAKE A TEACHER (only you can do this, here in the SQL Editor):
--   update profiles set teacher_verified = true where username = 'their_username';
-- Only verified teachers can make tests public. Anyone can still pick
-- "Teacher / Mentor" at signup, but it gives no extra powers by itself.
-- =====================================================================
