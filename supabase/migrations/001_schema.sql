-- ==============================================
-- NutriTrack Pro — Complete Database Schema
-- Run this in Supabase SQL Editor
-- ==============================================

-- ──────────────────────────────────────────────
-- PROFILES
-- ──────────────────────────────────────────────
create table if not exists public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  email text,
  name text,
  avatar_url text,

  -- Onboarding
  primary_goal text,
  motivation text,
  past_attempts text,
  failure_reasons text[],
  food_weakness text,

  -- Physical
  current_weight_kg float,
  target_weight_kg float,
  height_cm float,
  age integer,
  gender text,

  -- Lifestyle
  activity_level text,
  diet_type text default 'none',
  allergies text[],
  meal_frequency integer default 3,
  loss_speed_kg_per_week float default 0.5,

  -- Nutrition Goals
  daily_calorie_goal integer default 2000,
  protein_goal_g integer default 150,
  carbs_goal_g integer default 225,
  fat_goal_g integer default 65,
  water_goal_glasses integer default 8,

  -- Accountability
  accountability_enabled boolean default true,
  checkin_time text default 'morning',

  -- Subscription
  subscription_status text default 'trial',
  subscription_tier text,
  subscription_expires_at timestamptz,
  revenuecat_customer_id text,

  -- Progress
  streak_days integer default 0,
  longest_streak integer default 0,
  last_log_date date,
  onboarding_completed boolean default false,
  units_system text default 'metric',

  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
alter table public.profiles enable row level security;
drop policy if exists "profiles_own" on public.profiles;
create policy "profiles_own" on public.profiles
  for all using (auth.uid() = id);
-- Auto-create profile on new user
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
-- ──────────────────────────────────────────────
-- FOOD LOGS
-- ──────────────────────────────────────────────
create table if not exists public.food_logs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  log_date date default current_date not null,
  meal_type text not null check (meal_type in ('breakfast','lunch','dinner','snacks')),
  food_name text not null,
  brand text,
  serving_size text,
  quantity float default 1,
  calories integer not null,
  protein_g float default 0,
  carbs_g float default 0,
  fat_g float default 0,
  fiber_g float default 0,
  sugar_g float default 0,
  sodium_mg float default 0,
  photo_url text,
  ai_analyzed boolean default false,
  ai_confidence float,
  notes text,
  created_at timestamptz default now()
);
alter table public.food_logs enable row level security;
drop policy if exists "food_logs_own" on public.food_logs;
create policy "food_logs_own" on public.food_logs
  for all using (auth.uid() = user_id);
create index if not exists food_logs_user_date on public.food_logs(user_id, log_date);
-- ──────────────────────────────────────────────
-- WEIGHT LOGS
-- ──────────────────────────────────────────────
create table if not exists public.weight_logs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  weight_kg float not null,
  notes text,
  logged_at timestamptz default now()
);
alter table public.weight_logs enable row level security;
drop policy if exists "weight_logs_own" on public.weight_logs;
create policy "weight_logs_own" on public.weight_logs
  for all using (auth.uid() = user_id);
-- ──────────────────────────────────────────────
-- WATER LOGS
-- ──────────────────────────────────────────────
create table if not exists public.water_logs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  log_date date default current_date,
  glasses integer default 1,
  created_at timestamptz default now()
);
alter table public.water_logs enable row level security;
drop policy if exists "water_logs_own" on public.water_logs;
create policy "water_logs_own" on public.water_logs
  for all using (auth.uid() = user_id);
-- ──────────────────────────────────────────────
-- EXERCISE LOGS
-- ──────────────────────────────────────────────
create table if not exists public.exercise_logs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  log_date date default current_date,
  exercise_type text not null,
  duration_minutes integer,
  calories_burned integer,
  distance_km float,
  notes text,
  created_at timestamptz default now()
);
alter table public.exercise_logs enable row level security;
drop policy if exists "exercise_logs_own" on public.exercise_logs;
create policy "exercise_logs_own" on public.exercise_logs
  for all using (auth.uid() = user_id);
-- ──────────────────────────────────────────────
-- SUBSCRIPTIONS
-- ──────────────────────────────────────────────
create table if not exists public.subscriptions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null unique,
  revenuecat_customer_id text,
  product_id text,
  status text default 'active',
  platform text,
  expires_at timestamptz,
  cancelled_at timestamptz,
  updated_at timestamptz default now()
);
alter table public.subscriptions enable row level security;
drop policy if exists "subscriptions_own" on public.subscriptions;
create policy "subscriptions_own" on public.subscriptions
  for all using (auth.uid() = user_id);
-- ──────────────────────────────────────────────
-- AI COACH MESSAGES
-- ──────────────────────────────────────────────
create table if not exists public.coach_messages (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  role text not null check (role in ('user','assistant')),
  content text not null,
  created_at timestamptz default now()
);
alter table public.coach_messages enable row level security;
drop policy if exists "coach_messages_own" on public.coach_messages;
create policy "coach_messages_own" on public.coach_messages
  for all using (auth.uid() = user_id);
-- ──────────────────────────────────────────────
-- STORAGE BUCKETS
-- ──────────────────────────────────────────────
insert into storage.buckets (id, name, public)
values ('food-scans', 'food-scans', true)
on conflict (id) do nothing;
create policy "Auth users upload scans"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'food-scans');
create policy "Anyone can view scans"
  on storage.objects for select
  using (bucket_id = 'food-scans');
create policy "Users delete own scans"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'food-scans' and auth.uid()::text = (storage.foldername(name))[1]);
-- ──────────────────────────────────────────────
-- EDGE FUNCTION SECRETS (run separately in Supabase CLI)
-- supabase secrets set ANTHROPIC_API_KEY=sk-ant-api03-...
-- supabase secrets set REVENUECAT_WEBHOOK_SECRET=your_secret
-- ──────────────────────────────────────────────;
