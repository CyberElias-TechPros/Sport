-- Sporteefied foundation migration (P1-07 starter / P2-ready)
-- PostgreSQL / Supabase compatible. Review before applying.

create extension if not exists "pgcrypto";

-- ========== identity / access ==========
create table if not exists user_profiles (
  user_id uuid primary key,
  display_name text,
  handle text unique,
  avatar_url text,
  bio text,
  country_code text,
  timezone text,
  visibility text not null default 'public',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists roles (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists user_roles (
  user_id uuid not null,
  role_id uuid not null references roles(id) on delete cascade,
  granted_by uuid,
  granted_at timestamptz not null default now(),
  primary key (user_id, role_id)
);

-- ========== sports catalog ==========
create table if not exists sports (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null,
  is_active boolean not null default true,
  display_config jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists competitions (
  id uuid primary key default gen_random_uuid(),
  sport_id uuid not null references sports(id) on delete restrict,
  country_code text,
  name text not null,
  slug text not null unique,
  level text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists seasons (
  id uuid primary key default gen_random_uuid(),
  competition_id uuid not null references competitions(id) on delete restrict,
  name text not null,
  start_date date,
  end_date date,
  is_current boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists teams (
  id uuid primary key default gen_random_uuid(),
  sport_id uuid not null references sports(id) on delete restrict,
  country_code text,
  name text not null,
  short_name text,
  slug text not null unique,
  logo_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists players (
  id uuid primary key default gen_random_uuid(),
  sport_id uuid not null references sports(id) on delete restrict,
  country_code text,
  full_name text not null,
  short_name text,
  slug text not null unique,
  date_of_birth date,
  photo_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ========== events ==========
create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  sport_id uuid not null references sports(id) on delete restrict,
  competition_id uuid references competitions(id) on delete set null,
  season_id uuid references seasons(id) on delete set null,
  start_time_utc timestamptz not null,
  venue text,
  status text not null check (status in ('scheduled','live','completed','postponed','cancelled','delayed')),
  round text,
  sport_specific_data jsonb not null default '{}'::jsonb,
  last_synced_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists event_participants (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  participant_type text not null check (participant_type in ('team','player','entrant')),
  team_id uuid references teams(id) on delete set null,
  player_id uuid references players(id) on delete set null,
  name text not null,
  short_name text,
  side text check (side in ('home','away','neutral')),
  score text,
  created_at timestamptz not null default now()
);

-- ========== providers / ingestion ==========
create table if not exists providers (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  type text not null check (type in ('sports_data','news','rss','dataset')),
  base_url text,
  terms_url text,
  status text not null default 'inactive',
  enabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists provider_mappings (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references providers(id) on delete cascade,
  entity_type text not null,
  external_id text not null,
  internal_id uuid not null,
  payload_hash text,
  last_synced_at timestamptz,
  created_at timestamptz not null default now(),
  unique (provider_id, entity_type, external_id)
);

create table if not exists ingestion_jobs (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid references providers(id) on delete set null,
  job_type text not null,
  status text not null check (status in ('queued','running','succeeded','failed','cancelled')),
  started_at timestamptz,
  finished_at timestamptz,
  error_summary text,
  created_at timestamptz not null default now()
);

-- ========== editorial ==========
create table if not exists articles (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('external','editorial')),
  title text not null,
  slug text not null unique,
  summary text,
  body text,
  status text not null check (status in ('draft','in_review','scheduled','published','archived')),
  author_name text,
  source_name text,
  source_url text,
  canonical_url text,
  image_url text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ========== indexes ==========
create index if not exists idx_events_sport_start on events (sport_id, start_time_utc desc);
create index if not exists idx_events_status on events (status);
create index if not exists idx_event_participants_event on event_participants (event_id);
create index if not exists idx_articles_status_published on articles (status, published_at desc);
create index if not exists idx_provider_mappings_internal on provider_mappings (internal_id);

-- ========== seed roles ==========
insert into roles (name, description) values
  ('visitor', 'Unauthenticated public user'),
  ('registered', 'Authenticated fan'),
  ('contributor', 'Approved content submitter'),
  ('editor', 'Editorial content manager'),
  ('moderator', 'Community moderator'),
  ('admin', 'Platform administrator'),
  ('system_service', 'Background worker/service')
on conflict (name) do nothing;
