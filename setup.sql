
-- ==========================================
-- MODERN SETU - SUPABASE DATABASE
-- Corrected SQL Version
-- ==========================================

-- 1. PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  username text UNIQUE,
  role text DEFAULT 'student',
  created_at timestamptz DEFAULT now()
);

-- Add missing profile columns
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS full_name text;

ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS username text;

ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS role text DEFAULT 'student';

ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS bio text;

ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS avatar_url text;

ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS links text[] DEFAULT '{}';

ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS is_public boolean DEFAULT false;

-- Profile RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles read" ON public.profiles;
DROP POLICY IF EXISTS "profiles insert own" ON public.profiles;
DROP POLICY IF EXISTS "profiles update own" ON public.profiles;

CREATE POLICY "profiles read"
ON public.profiles
FOR SELECT
TO anon, authenticated
USING (is_public = true OR auth.uid() = id);

CREATE POLICY "profiles insert own"
ON public.profiles
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles update own"
ON public.profiles
FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);


-- 2. GOALS TABLE
CREATE TABLE IF NOT EXISTS public.goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid()
    REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  kind text NOT NULL
    CHECK (kind IN ('daily','weekly','monthly','yearly','lifetime')),
  done boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "goals own" ON public.goals;

CREATE POLICY "goals own"
ON public.goals
FOR ALL
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);


-- 3. REMOVE OLD EMAIL FUNCTION
DROP FUNCTION IF EXISTS public.get_email_by_username(text);


-- 4. UNIQUE USERNAME (CASE INSENSITIVE)
CREATE UNIQUE INDEX IF NOT EXISTS profiles_username_lower_idx
ON public.profiles (lower(username));


-- 5. USERNAME AVAILABILITY FUNCTION
CREATE OR REPLACE FUNCTION public.username_available(u text)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT NOT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE lower(username) = lower(u)
  );
$$;

GRANT EXECUTE ON FUNCTION public.username_available(text)
TO anon, authenticated;


-- 6. FOLLOWS TABLE
CREATE TABLE IF NOT EXISTS public.follows (
  follower uuid NOT NULL DEFAULT auth.uid()
    REFERENCES auth.users(id) ON DELETE CASCADE,
  following uuid NOT NULL
    REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  PRIMARY KEY (follower, following),
  CHECK (follower <> following)
);

ALTER TABLE public.follows ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "follows read" ON public.follows;
DROP POLICY IF EXISTS "follows insert" ON public.follows;
DROP POLICY IF EXISTS "follows delete" ON public.follows;

CREATE POLICY "follows read"
ON public.follows
FOR SELECT
TO authenticated
USING (
  follower = auth.uid() OR following = auth.uid()
);

CREATE POLICY "follows insert"
ON public.follows
FOR INSERT
TO authenticated
WITH CHECK (follower = auth.uid());

CREATE POLICY "follows delete"
ON public.follows
FOR DELETE
TO authenticated
USING (follower = auth.uid());


-- 7. AVATAR STORAGE BUCKET
INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "avatars read" ON storage.objects;
DROP POLICY IF EXISTS "avatars write own" ON storage.objects;
DROP POLICY IF EXISTS "avatars update own" ON storage.objects;
DROP POLICY IF EXISTS "avatars delete own" ON storage.objects;

CREATE POLICY "avatars read"
ON storage.objects
FOR SELECT
USING (bucket_id = 'avatars');

CREATE POLICY "avatars write own"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'avatars'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "avatars update own"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'avatars'
  AND (storage.foldername(name))[1] = auth.uid()::text
)
WITH CHECK (
  bucket_id = 'avatars'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "avatars delete own"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'avatars'
  AND (storage.foldername(name))[1] = auth.uid()::text
);


-- 8. GOALS V2 - TODAY + HISTORY
ALTER TABLE public.goals
DROP CONSTRAINT IF EXISTS goals_kind_check;

ALTER TABLE public.goals
ADD CONSTRAINT goals_kind_check
CHECK (
  kind IN ('today','daily','weekly','monthly','yearly','lifetime')
);

ALTER TABLE public.goals
ADD COLUMN IF NOT EXISTS for_date date;

ALTER TABLE public.goals
ADD COLUMN IF NOT EXISTS archived_at timestamptz;


-- 9. GOAL HISTORY TABLE
CREATE TABLE IF NOT EXISTS public.goal_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id uuid NOT NULL
    REFERENCES public.goals(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid()
    REFERENCES auth.users(id) ON DELETE CASCADE,
  period_key text NOT NULL,
  done_on date NOT NULL DEFAULT current_date,
  UNIQUE (goal_id, period_key)
);

ALTER TABLE public.goal_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "logs own" ON public.goal_logs;

CREATE POLICY "logs own"
ON public.goal_logs
FOR ALL
TO authenticated
USING (
  auth.uid() = user_id
  AND EXISTS (
    SELECT 1 FROM public.goals g
    WHERE g.id = goal_logs.goal_id
    AND g.user_id = auth.uid()
  )
)
WITH CHECK (
  auth.uid() = user_id
  AND EXISTS (
    SELECT 1 FROM public.goals g
    WHERE g.id = goal_logs.goal_id
    AND g.user_id = auth.uid()
  )
);

-- ==========================================
-- MODERN SETU DATABASE SETUP COMPLETE
-- ==========================================
