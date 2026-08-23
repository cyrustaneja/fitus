-- ================================================================
-- FitUs Database Schema (PostgreSQL / Supabase)
-- Multi-Tenant Isolation with Row Level Security (RLS)
-- Single Shared Source of Truth for all 8 AI Specialized Agents
-- ================================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ----------------------------------------------------------------
-- 1. Profiles Table (User Body, Lifestyle & Preferences)
-- ----------------------------------------------------------------
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text,
  full_name text,
  age int check (age > 10 and age < 120),
  sex text check (sex in ('male', 'female')),
  height_cm numeric check (height_cm > 50 and height_cm < 250),
  current_weight_kg numeric check (current_weight_kg > 20 and current_weight_kg < 300),
  target_weight_kg numeric check (target_weight_kg > 20 and target_weight_kg < 300),
  waist_cm numeric check (waist_cm > 30 and waist_cm < 250),
  body_fat_pct numeric check (body_fat_pct >= 3 and body_fat_pct <= 60),
  occupation text,
  daily_activity_level text check (daily_activity_level in ('sedentary', 'lightly_active', 'moderately_active', 'very_active')),
  avg_steps_target int default 8000,
  sleep_schedule text,
  cooking_ability text check (cooking_ability in ('none', 'basic', 'intermediate', 'advanced')),
  diet_type text check (diet_type in ('vegetarian', 'non_vegetarian', 'eggitarian', 'vegan', 'keto')),
  allows_eggs boolean default true,
  allows_dairy boolean default true,
  uses_protein_powder boolean default true,
  disliked_foods jsonb default '[]'::jsonb,
  favorite_foods jsonb default '[]'::jsonb,
  allergies jsonb default '[]'::jsonb,
  behavioral_triggers jsonb default '[]'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ----------------------------------------------------------------
-- 2. Nutrition Target History (Immutable Target Changes Log)
-- ----------------------------------------------------------------
create table if not exists public.nutrition_target_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade not null,
  calorie_target int not null check (calorie_target >= 1200),
  protein_target_g int not null check (protein_target_g >= 40),
  fat_target_g int not null check (fat_target_g >= 20),
  carbs_target_g int not null check (carbs_target_g >= 30),
  step_target int not null default 8000,
  calculation_method text not null default 'Mifflin-St Jeor',
  reason_for_change text not null,
  created_at timestamptz default now()
);

-- ----------------------------------------------------------------
-- 3. Meal Plans & Day Types
-- ----------------------------------------------------------------
create table if not exists public.meal_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade not null,
  day_type text not null, -- 'veg_protein_powder', 'non_veg', 'high_satiety', 'travel', etc.
  meals_json jsonb not null,
  is_active boolean default true,
  created_at timestamptz default now()
);

-- ----------------------------------------------------------------
-- 4. Meal Logs (Natural Language & Parsed DTOs)
-- ----------------------------------------------------------------
create table if not exists public.meal_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade not null,
  meal_name text default 'Logged Meal',
  logged_text text not null,
  parsed_foods jsonb not null,
  total_calories int not null,
  total_protein_g int not null,
  total_carbs_g int not null,
  total_fat_g int not null,
  confidence_score numeric default 1.0,
  logged_at timestamptz default now()
);

-- ----------------------------------------------------------------
-- 5. Training Plans & Session Logs
-- ----------------------------------------------------------------
create table if not exists public.workout_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  split_type text not null, -- 'Upper/Lower', 'Push/Pull/Legs', 'Full Body'
  exercises_json jsonb not null,
  is_active boolean default true,
  created_at timestamptz default now()
);

create table if not exists public.workout_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade not null,
  workout_plan_id uuid references public.workout_plans on delete set null,
  workout_name text not null,
  completed_at timestamptz default now(),
  logs_json jsonb not null, -- Array of { exercise, set, reps, weight_kg, rir }
  notes text
);

-- ----------------------------------------------------------------
-- 6. Daily Check-ins & Body Metric Logs
-- ----------------------------------------------------------------
create table if not exists public.daily_checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade not null,
  date date not null,
  weight_kg numeric check (weight_kg > 20 and weight_kg < 300),
  waist_cm numeric check (waist_cm > 30 and waist_cm < 250),
  steps int check (steps >= 0),
  sleep_hours numeric check (sleep_hours >= 0 and sleep_hours <= 24),
  hunger_rating int check (hunger_rating >= 1 and hunger_rating <= 10),
  energy_rating int check (energy_rating >= 1 and energy_rating <= 10),
  notes text,
  created_at timestamptz default now(),
  unique (user_id, date)
);

-- ----------------------------------------------------------------
-- 7. Monitoring Events & Intervention Log
-- ----------------------------------------------------------------
create table if not exists public.monitoring_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade not null,
  event_type text not null, -- 'MISSING_2_DAYS', 'CALORIE_OVER', 'WEIGHT_PLATEAU', 'STREAK_7'
  severity text check (severity in ('info', 'warning', 'critical', 'celebration')),
  event_payload jsonb not null,
  intervened boolean default false,
  created_at timestamptz default now()
);

-- ----------------------------------------------------------------
-- 8. Weekly Reviews
-- ----------------------------------------------------------------
create table if not exists public.weekly_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade not null,
  start_date date not null,
  end_date date not null,
  weight_avg_start numeric,
  weight_avg_end numeric,
  adherence_pct numeric,
  decision text check (decision in ('CONTINUE', 'MODIFY', 'INVESTIGATE')),
  summary text not null,
  changes_json jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

-- ----------------------------------------------------------------
-- 9. Shared Couple Dashboard Metrics
-- ----------------------------------------------------------------
create table if not exists public.couple_habits (
  id uuid primary key default gen_random_uuid(),
  user_a_id uuid references auth.users on delete cascade not null,
  user_b_id uuid references auth.users on delete cascade not null,
  couple_name text default 'Team FitUs',
  created_at timestamptz default now()
);

-- ================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ================================================================

alter table public.profiles enable row level security;
alter table public.nutrition_target_history enable row level security;
alter table public.meal_plans enable row level security;
alter table public.meal_logs enable row level security;
alter table public.workout_plans enable row level security;
alter table public.workout_sessions enable row level security;
alter table public.daily_checkins enable row level security;
alter table public.monitoring_events enable row level security;
alter table public.weekly_reviews enable row level security;
alter table public.couple_habits enable row level security;

-- Profiles Policies
create policy "User can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "User can update own profile" on public.profiles for update using (auth.uid() = id);
create policy "User can insert own profile" on public.profiles for insert with check (auth.uid() = id);

-- Generic User Policies for all sub-tables
create policy "User can manage target history" on public.nutrition_target_history for all using (auth.uid() = user_id);
create policy "User can manage meal plans" on public.meal_plans for all using (auth.uid() = user_id);
create policy "User can manage meal logs" on public.meal_logs for all using (auth.uid() = user_id);
create policy "User can manage workout plans" on public.workout_plans for all using (auth.uid() = user_id);
create policy "User can manage workout sessions" on public.workout_sessions for all using (auth.uid() = user_id);
create policy "User can manage daily checkins" on public.daily_checkins for all using (auth.uid() = user_id);
create policy "User can manage monitoring events" on public.monitoring_events for all using (auth.uid() = user_id);
create policy "User can manage weekly reviews" on public.weekly_reviews for all using (auth.uid() = user_id);
create policy "Couple habits shared access" on public.couple_habits for select using (auth.uid() = user_a_id or auth.uid() = user_b_id);
