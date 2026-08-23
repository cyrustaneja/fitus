-- ==============================================================================
-- FitUs Database Schema & Security Rules (PostgreSQL)
-- Run this in your Supabase SQL Editor: https://supabase.com/dashboard/project/xjosrqilgdlrssboyrff/sql/new
-- ==============================================================================

-- 1. Create Profiles Table (Client Roster)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  client_id text unique not null,
  name text not null,
  role text not null default 'client',
  sex text not null,
  age integer,
  height_cm numeric,
  current_weight_kg numeric,
  target_weight_kg numeric,
  calories_target integer,
  protein_g integer,
  status text not null default 'active',
  biomarkers text,
  track_cycle boolean default false,
  last_period_date date,
  dietary_preference text default 'veg',
  whey_preference boolean default false,
  daily_activity_level text default 'sedentary',
  cravings text,
  bad_habits text,
  historical_failures text,
  original_goal_date date,
  current_goal_date date,
  agent_state text default 'ONBOARDING',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Create Daily Logs Table (Food, Workouts, Metrics)
create table if not exists public.daily_logs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  log_date date not null default current_date,
  calories_consumed integer default 0,
  protein_consumed integer default 0,
  carbs_consumed integer default 0,
  fat_consumed integer default 0,
  steps_count integer default 0,
  sleep_hours numeric(3,1),
  stress_level integer check (stress_level between 1 and 10),
  diet_type text,
  food_entries jsonb default '[]'::jsonb,
  workout_entries jsonb default '[]'::jsonb,
  ai_summary text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, log_date)
);

-- 3. Enable Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.daily_logs enable row level security;

-- 4. RLS Policies for Profiles
create policy "Anyone can view profiles"
  on public.profiles for select
  using ( true );

create policy "Users can update own profile"
  on public.profiles for update
  using ( auth.uid() = id );

-- 5. RLS Policies for Daily Logs
create policy "Users can manage their own logs"
  on public.daily_logs for all
  using ( auth.uid() = user_id );

create policy "Admins can view all logs"
  on public.daily_logs for select
  using ( public.is_admin() );
