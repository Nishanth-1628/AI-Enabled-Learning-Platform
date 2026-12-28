-- AI Enabled Learning Platform - Initial Schema & RLS Policies
-- Follows Supabase Postgres Best Practices:
-- 1. RLS enabled on all public tables
-- 2. (select auth.uid()) wrapped for query plan caching
-- 3. Explicit TO authenticated role targeting (never auth.role())
-- 4. UPDATE policies include both USING and WITH CHECK
-- 5. Indexed user_id foreign keys

create extension if not exists pgcrypto;

-- 1. Student Profiles
create table if not exists public.student_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  avatar_url text,
  education_level text not null default 'Undergraduate',
  target_role text not null default 'Full-Stack Developer',
  preferred_language text not null default 'javascript',
  skill_level text not null default 'beginner' check (skill_level in ('beginner', 'intermediate', 'advanced')),
  coding_score integer not null default 0 check (coding_score between 0 and 100),
  communication_score integer not null default 0 check (communication_score between 0 and 100),
  reading_score integer not null default 0 check (reading_score between 0 and 100),
  overall_score integer not null default 0 check (overall_score between 0 and 100),
  streak_days integer not null default 0 check (streak_days >= 0),
  xp_points integer not null default 0 check (xp_points >= 0),
  onboarding_completed boolean not null default false,
  weak_areas text[] not null default '{}',
  strengths text[] not null default '{}',
  reminder_enabled boolean not null default true,
  reminder_time text not null default '09:00',
  reminder_timezone text not null default 'Asia/Kolkata',
  last_reminded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.student_profiles enable row level security;

create policy "Users can view their own profile"
  on public.student_profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Users can insert their own profile"
  on public.student_profiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

create policy "Users can update their own profile"
  on public.student_profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- 2. Daily Tasks
create table if not exists public.daily_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  task_date date not null default current_date,
  title text not null,
  description text not null,
  category text not null check (category in ('coding', 'communication', 'reading', 'concept')),
  difficulty text not null default 'medium' check (difficulty in ('easy', 'medium', 'hard')),
  estimated_minutes integer not null default 15 check (estimated_minutes > 0),
  status text not null default 'pending' check (status in ('pending', 'completed')),
  xp_reward integer not null default 25,
  ai_generated boolean not null default true,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create index if not exists daily_tasks_user_date_idx on public.daily_tasks (user_id, task_date desc);
alter table public.daily_tasks enable row level security;

create policy "Users can view their own daily tasks"
  on public.daily_tasks for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own daily tasks"
  on public.daily_tasks for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own daily tasks"
  on public.daily_tasks for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own daily tasks"
  on public.daily_tasks for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 3. Assessments (Coding, Communication, Reading, Initial Evaluation)
create table if not exists public.assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  type text not null check (type in ('coding', 'communication', 'reading', 'initial')),
  title text not null,
  prompt text not null,
  submission jsonb not null default '{}'::jsonb,
  score integer not null default 0 check (score between 0 and 100),
  ai_feedback jsonb not null default '{}'::jsonb,
  duration_seconds integer not null default 0 check (duration_seconds >= 0),
  created_at timestamptz not null default now()
);

create index if not exists assessments_user_created_idx on public.assessments (user_id, created_at desc);
create index if not exists assessments_user_type_idx on public.assessments (user_id, type);
alter table public.assessments enable row level security;

create policy "Users can view their own assessments"
  on public.assessments for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert their own assessments"
  on public.assessments for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own assessments"
  on public.assessments for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 4. Personalized Learning Paths
create table if not exists public.learning_paths (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  goal text not null,
  current_week integer not null default 1 check (current_week >= 1),
  modules jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists learning_paths_user_idx on public.learning_paths (user_id, updated_at desc);
alter table public.learning_paths enable row level security;

create policy "Users can view their own learning paths"
  on public.learning_paths for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own learning paths"
  on public.learning_paths for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own learning paths"
  on public.learning_paths for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 5. AI Assistant Chat History
create table if not exists public.assistant_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  topic text not null default 'general',
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists assistant_messages_user_created_idx on public.assistant_messages (user_id, created_at asc);
alter table public.assistant_messages enable row level security;

create policy "Users can view their own assistant messages"
  on public.assistant_messages for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert their own assistant messages"
  on public.assistant_messages for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own assistant messages"
  on public.assistant_messages for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 6. Email Reminder Logs
create table if not exists public.reminder_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  recipient_email text not null,
  subject text not null,
  body text not null,
  status text not null check (status in ('sent', 'preview', 'failed')),
  sent_at timestamptz not null default now()
);

create index if not exists reminder_logs_user_sent_idx on public.reminder_logs (user_id, sent_at desc);
alter table public.reminder_logs enable row level security;

create policy "Users can view their own reminder logs"
  on public.reminder_logs for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert their own reminder logs"
  on public.reminder_logs for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

-- 7. Updated-at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists student_profiles_set_updated_at on public.student_profiles;
create trigger student_profiles_set_updated_at
  before update on public.student_profiles
  for each row execute function public.set_updated_at();

drop trigger if exists learning_paths_set_updated_at on public.learning_paths;
create trigger learning_paths_set_updated_at
  before update on public.learning_paths
  for each row execute function public.set_updated_at();

-- 8. Auto-create student profile when a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.student_profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(coalesce(new.email, 'Student'), '@', 1)),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from PUBLIC, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 9. Explicit Data API grants (works even if automatic Data API exposure is disabled)
grant usage on schema public to authenticated;
grant select, insert, update, delete on table
  public.student_profiles,
  public.daily_tasks,
  public.assessments,
  public.learning_paths,
  public.assistant_messages,
  public.reminder_logs
to authenticated;

