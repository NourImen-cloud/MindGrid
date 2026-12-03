-- MindGrid Supabase PostgreSQL Schema
-- Run this in your Supabase SQL Editor to set up tables and Row Level Security.

create extension if not exists "uuid-ossp";

-- 1. Player Profiles
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  display_name text not null default 'MindGrid Player',
  avatar_emoji text not null default '🐱',
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- 2. Player Statistics
create table if not exists public.player_stats (
  user_id uuid references auth.users on delete cascade primary key,
  xp integer not null default 0,
  level integer not null default 1,
  total_solved integer not null default 0,
  sudoku_solved integer not null default 0,
  kakuro_solved integer not null default 0,
  current_streak integer not null default 0,
  longest_streak integer not null default 0,
  last_played_date date,
  best_times jsonb not null default '{}'::jsonb,
  total_time_seconds integer not null default 0,
  perfect_solves integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.player_stats enable row level security;

create policy "Users can manage their own stats"
  on public.player_stats for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. Puzzle History
create table if not exists public.puzzle_history (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  game_type text not null check (game_type in ('sudoku', 'kakuro')),
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard', 'expert')),
  elapsed_seconds integer not null,
  mistakes integer not null default 0,
  hints_used integer not null default 0,
  xp_earned integer not null default 0,
  is_daily boolean not null default false,
  daily_date date,
  completed_at timestamptz not null default now()
);

alter table public.puzzle_history enable row level security;

create policy "Users can manage their own puzzle history"
  on public.puzzle_history for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 4. Unlocked Achievements
create table if not exists public.player_achievements (
  user_id uuid references auth.users on delete cascade not null,
  achievement_id text not null,
  unlocked_at timestamptz not null default now(),
  primary key (user_id, achievement_id)
);

alter table public.player_achievements enable row level security;

create policy "Users can manage their own achievements"
  on public.player_achievements for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
