create extension if not exists "pgcrypto";

do $$ begin
  if not exists (select 1 from pg_type where typname = 'diet_type') then
    create type diet_type as enum ('none', 'vegetarian', 'vegan', 'pescatarian', 'keto', 'other');
  end if;
  if not exists (select 1 from pg_type where typname = 'recipe_source_type') then
    create type recipe_source_type as enum ('generated', 'imported', 'manual');
  end if;
  if not exists (select 1 from pg_type where typname = 'week_plan_status') then
    create type week_plan_status as enum ('draft', 'active', 'archived');
  end if;
  if not exists (select 1 from pg_type where typname = 'day_of_week') then
    create type day_of_week as enum ('mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun');
  end if;
  if not exists (select 1 from pg_type where typname = 'shopping_list_status') then
    create type shopping_list_status as enum ('active', 'completed');
  end if;
  if not exists (select 1 from pg_type where typname = 'shopping_category') then
    create type shopping_category as enum ('produce', 'dairy', 'meat', 'pantry', 'frozen', 'other');
  end if;
  if not exists (select 1 from pg_type where typname = 'chat_session_type') then
    create type chat_session_type as enum ('planning', 'cooking');
  end if;
  if not exists (select 1 from pg_type where typname = 'chat_role') then
    create type chat_role as enum ('user', 'assistant', 'system');
  end if;
end $$;

create table if not exists organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  meal_slots jsonb not null default '[]'::jsonb,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists organization_members (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member',
  permissions jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (organization_id, user_id)
);

create table if not exists profiles (
  id uuid primary key default gen_random_uuid(),
  organization_member_id uuid not null references organization_members(id) on delete cascade,
  display_name text not null,
  avatar_url text,
  likes text[] not null default '{}',
  dislikes text[] not null default '{}',
  diet diet_type not null default 'none',
  allergies text[] not null default '{}',
  medical_restrictions text[] not null default '{}',
  goals text[] not null default '{}',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists recipes (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  created_by uuid references organization_members(id) on delete set null,
  title text not null,
  description text,
  servings integer not null default 1,
  prep_time_min integer,
  cook_time_min integer,
  ingredients jsonb not null default '[]'::jsonb,
  steps jsonb not null default '[]'::jsonb,
  source_url text,
  source_type recipe_source_type not null default 'manual',
  is_public boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists week_plans (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  week_start_date date not null,
  status week_plan_status not null default 'draft',
  created_by uuid references organization_members(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists planned_meals (
  id uuid primary key default gen_random_uuid(),
  week_plan_id uuid not null references week_plans(id) on delete cascade,
  recipe_id uuid references recipes(id) on delete set null,
  day day_of_week not null,
  slot text not null,
  servings_override integer,
  created_at timestamptz not null default now()
);

create table if not exists shopping_lists (
  id uuid primary key default gen_random_uuid(),
  week_plan_id uuid not null references week_plans(id) on delete cascade,
  status shopping_list_status not null default 'active',
  created_at timestamptz not null default now()
);

create table if not exists shopping_items (
  id uuid primary key default gen_random_uuid(),
  shopping_list_id uuid not null references shopping_lists(id) on delete cascade,
  name text not null,
  quantity numeric,
  unit text,
  category shopping_category not null default 'other',
  checked_by uuid references organization_members(id) on delete set null,
  checked_at timestamptz,
  is_manual boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists chat_sessions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  type chat_session_type not null,
  context jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists chat_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references chat_sessions(id) on delete cascade,
  role chat_role not null,
  content text not null,
  member_id uuid references organization_members(id) on delete set null,
  created_at timestamptz not null default now()
);
