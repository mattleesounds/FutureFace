-- Future Face Database Schema
-- Run this SQL in the Supabase SQL Editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Profiles table (extends Supabase auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique,
  credits integer default 0 not null,
  has_used_free_generation boolean default false not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Enable RLS
alter table public.profiles enable row level security;

-- Profiles policies
create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id);

create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);

-- Function to handle new user signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, credits, has_used_free_generation)
  values (new.id, new.email, 0, false);
  return new;
end;
$$ language plpgsql security definer;

-- Trigger for new user signup
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Generations table (for history and analytics)
create table public.generations (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles on delete cascade not null,
  settings jsonb not null,
  model_used text not null,
  was_free boolean default false not null,
  created_at timestamptz default now() not null
);

-- Enable RLS
alter table public.generations enable row level security;

-- Generations policies
create policy "Users can view own generations" on public.generations
  for select using (auth.uid() = user_id);

create policy "Users can insert own generations" on public.generations
  for insert with check (auth.uid() = user_id);

-- Purchases table
create table public.purchases (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles on delete cascade not null,
  stripe_session_id text unique not null,
  tier text not null,
  credits_purchased integer not null,
  amount_cents integer not null,
  status text default 'pending' not null,
  created_at timestamptz default now() not null
);

-- Enable RLS
alter table public.purchases enable row level security;

-- Purchases policies
create policy "Users can view own purchases" on public.purchases
  for select using (auth.uid() = user_id);

-- Function to use free generation
create or replace function public.use_free_generation(user_id uuid)
returns boolean as $$
declare
  already_used boolean;
begin
  select has_used_free_generation into already_used
  from public.profiles
  where id = user_id;

  if already_used then
    return false;
  end if;

  update public.profiles
  set has_used_free_generation = true, updated_at = now()
  where id = user_id;

  return true;
end;
$$ language plpgsql security definer;

-- Function to use a paid credit
create or replace function public.use_credit(user_id uuid)
returns integer as $$
declare
  current_credits integer;
begin
  select credits into current_credits
  from public.profiles
  where id = user_id;

  if current_credits <= 0 then
    return -1;
  end if;

  update public.profiles
  set credits = credits - 1, updated_at = now()
  where id = user_id;

  return current_credits - 1;
end;
$$ language plpgsql security definer;

-- Function to add credits (called by webhook)
create or replace function public.add_credits(user_id uuid, amount integer)
returns integer as $$
declare
  new_credits integer;
begin
  update public.profiles
  set credits = credits + amount, updated_at = now()
  where id = user_id
  returning credits into new_credits;

  return new_credits;
end;
$$ language plpgsql security definer;
