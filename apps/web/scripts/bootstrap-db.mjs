#!/usr/bin/env node
/**
 * Idempotent Supabase schema bootstrap for deployment builds.
 * Runs when a Postgres connection URL is available (Vercel/Supabase integration).
 * Safe to run repeatedly: SQL uses IF NOT EXISTS / ON CONFLICT / DROP POLICY IF EXISTS.
 */
import { createRequire } from 'node:module';

const FOUNDATION_SQL = `-- Sporteefied foundation migration (P1-07 starter / P2-ready)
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
`;

const AUTH_RLS_SQL = `-- P1-08 / P1-09: Supabase Auth profile bootstrap and least-privilege RLS.
-- User decision: guests may read public content, and optional accounts support protected actions.
-- Supabase Auth sign-up/confirmation settings are configured in supabase/config.toml and the project dashboard.

-- Tie application identity rows to Supabase Auth users.
do $$
begin
  if not exists (
    select 1 from pg_catalog.pg_constraint
    where conname = 'user_profiles_user_id_auth_fkey'
      and conrelid = 'public.user_profiles'::regclass
  ) then
    alter table public.user_profiles
      add constraint user_profiles_user_id_auth_fkey
      foreign key (user_id) references auth.users(id) on delete cascade;
  end if;

  if not exists (
    select 1 from pg_catalog.pg_constraint
    where conname = 'user_roles_user_id_auth_fkey'
      and conrelid = 'public.user_roles'::regclass
  ) then
    alter table public.user_roles
      add constraint user_roles_user_id_auth_fkey
      foreign key (user_id) references auth.users(id) on delete cascade;
  end if;

  if not exists (
    select 1 from pg_catalog.pg_constraint
    where conname = 'user_roles_granted_by_auth_fkey'
      and conrelid = 'public.user_roles'::regclass
  ) then
    alter table public.user_roles
      add constraint user_roles_granted_by_auth_fkey
      foreign key (granted_by) references auth.users(id) on delete set null;
  end if;

  if not exists (
    select 1 from pg_catalog.pg_constraint
    where conname = 'user_profiles_visibility_check'
      and conrelid = 'public.user_profiles'::regclass
  ) then
    alter table public.user_profiles
      add constraint user_profiles_visibility_check
      check (visibility in ('public', 'private'));
  end if;

  if not exists (
    select 1 from pg_catalog.pg_constraint
    where conname = 'articles_external_body_empty_check'
      and conrelid = 'public.articles'::regclass
  ) then
    alter table public.articles
      add constraint articles_external_body_empty_check
      check (type <> 'external' or body is null or pg_catalog.btrim(body) = '');
  end if;
end
$$;

-- Create a profile and the ordinary registered role when Supabase Auth creates a user.
-- The function is narrowly scoped and uses a fixed search_path to avoid object shadowing.
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  registered_role_id uuid;
  supplied_display_name text;
begin
  supplied_display_name := nullif(pg_catalog.btrim(new.raw_user_meta_data ->> 'display_name'), '');

  insert into public.user_profiles (user_id, display_name)
  values (new.id, supplied_display_name)
  on conflict (user_id) do nothing;

  select r.id into registered_role_id
  from public.roles as r
  where r.name = 'registered';

  if registered_role_id is not null then
    insert into public.user_roles (user_id, role_id)
    values (new.id, registered_role_id)
    on conflict (user_id, role_id) do nothing;
  end if;

  return new;
end;
$$;

revoke all on function public.handle_new_auth_user() from public;

drop trigger if exists on_auth_user_created_sporteefied on auth.users;
create trigger on_auth_user_created_sporteefied
after insert on auth.users
for each row execute function public.handle_new_auth_user();

-- This helper only answers whether the current user has a requested role.
-- It does not accept an arbitrary user id, preventing cross-user role probing.
create or replace function public.has_role(role_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles as ur
    join public.roles as r on r.id = ur.role_id
    where ur.user_id = (select auth.uid())
      and r.name = role_name
  );
$$;

revoke all on function public.has_role(text) from public;
grant execute on function public.has_role(text) to authenticated;

-- Keep updated_at useful for records edited by trusted server-side workflows.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

revoke all on function public.set_updated_at() from public;

drop trigger if exists user_profiles_set_updated_at on public.user_profiles;
create trigger user_profiles_set_updated_at before update on public.user_profiles
for each row execute function public.set_updated_at();

drop trigger if exists sports_set_updated_at on public.sports;
create trigger sports_set_updated_at before update on public.sports
for each row execute function public.set_updated_at();

drop trigger if exists competitions_set_updated_at on public.competitions;
create trigger competitions_set_updated_at before update on public.competitions
for each row execute function public.set_updated_at();

drop trigger if exists teams_set_updated_at on public.teams;
create trigger teams_set_updated_at before update on public.teams
for each row execute function public.set_updated_at();

drop trigger if exists players_set_updated_at on public.players;
create trigger players_set_updated_at before update on public.players
for each row execute function public.set_updated_at();

drop trigger if exists events_set_updated_at on public.events;
create trigger events_set_updated_at before update on public.events
for each row execute function public.set_updated_at();

drop trigger if exists providers_set_updated_at on public.providers;
create trigger providers_set_updated_at before update on public.providers
for each row execute function public.set_updated_at();

drop trigger if exists articles_set_updated_at on public.articles;
create trigger articles_set_updated_at before update on public.articles
for each row execute function public.set_updated_at();

-- Turn on RLS for every application table. Tables without explicit user-facing
-- policies below are unavailable to anon/authenticated; service_role is reserved
-- for trusted server-side/worker processes only.
alter table public.user_profiles enable row level security;
alter table public.roles enable row level security;
alter table public.user_roles enable row level security;
alter table public.sports enable row level security;
alter table public.competitions enable row level security;
alter table public.seasons enable row level security;
alter table public.teams enable row level security;
alter table public.players enable row level security;
alter table public.events enable row level security;
alter table public.event_participants enable row level security;
alter table public.providers enable row level security;
alter table public.provider_mappings enable row level security;
alter table public.ingestion_jobs enable row level security;
alter table public.articles enable row level security;

-- Explicit grants are paired with RLS policies. Start from no table privileges,
-- then grant only the user-facing reads/profile edits that have matching policies.
revoke all on all tables in schema public from anon, authenticated;
-- Future objects created by the migration owner stay private until explicitly granted.
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated;
alter default privileges for role postgres revoke execute on functions from public, anon, authenticated;
alter default privileges for role postgres in schema public revoke execute on functions from public, anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select on public.user_profiles to anon, authenticated;
grant update (display_name, handle, avatar_url, bio, country_code, timezone, visibility)
  on public.user_profiles to authenticated;
grant select on public.roles, public.user_roles to authenticated;
grant insert, update, delete on public.user_roles to authenticated;
grant select on public.sports, public.competitions, public.seasons, public.teams,
  public.players, public.events, public.event_participants, public.articles to anon, authenticated;
revoke all on public.providers, public.provider_mappings, public.ingestion_jobs from anon, authenticated;

-- Profiles: public profiles are readable, private profiles are visible only to their owner.
drop policy if exists user_profiles_read_public_or_self on public.user_profiles;
create policy user_profiles_read_public_or_self
on public.user_profiles for select to anon, authenticated
using (visibility = 'public' or user_id = (select auth.uid()));

drop policy if exists user_profiles_update_self on public.user_profiles;
create policy user_profiles_update_self
on public.user_profiles for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

-- Role names are not secret; role assignments are visible only to the user and staff.
drop policy if exists roles_authenticated_read on public.roles;
create policy roles_authenticated_read
on public.roles for select to authenticated
using (true);

drop policy if exists user_roles_read_self_or_admin on public.user_roles;
create policy user_roles_read_self_or_admin
on public.user_roles for select to authenticated
using (user_id = (select auth.uid()) or public.has_role('admin'));

drop policy if exists user_roles_admin_manage on public.user_roles;
create policy user_roles_admin_manage
on public.user_roles for all to authenticated
using (public.has_role('admin'))
with check (public.has_role('admin'));

-- Published stories only. External stories are constrained above to link-out metadata/summary.
drop policy if exists articles_read_published on public.articles;
create policy articles_read_published
on public.articles for select to anon, authenticated
using (status = 'published');

-- Public sports catalog reads; all writes remain server-side until a staff workflow exists.
-- OD-02 is resolved: anonymous visitors may read public/active content; private data stays protected.
drop policy if exists sports_read_active on public.sports;
create policy sports_read_active
on public.sports for select to anon, authenticated
using (is_active);

drop policy if exists competitions_read_active on public.competitions;
create policy competitions_read_active
on public.competitions for select to anon, authenticated
using (is_active);

drop policy if exists seasons_read_active_competitions on public.seasons;
create policy seasons_read_active_competitions
on public.seasons for select to anon, authenticated
using (exists (
  select 1 from public.competitions c
  where c.id = competition_id and c.is_active
));

drop policy if exists teams_read_active on public.teams;
create policy teams_read_active
on public.teams for select to anon, authenticated
using (is_active);

drop policy if exists players_read_active on public.players;
create policy players_read_active
on public.players for select to anon, authenticated
using (is_active);

drop policy if exists events_read_active_sports on public.events;
create policy events_read_active_sports
on public.events for select to anon, authenticated
using (
  exists (select 1 from public.sports s where s.id = sport_id and s.is_active)
  and (competition_id is null or exists (
    select 1 from public.competitions c
    where c.id = competition_id and c.is_active
  ))
);

drop policy if exists event_participants_read_visible_events on public.event_participants;
create policy event_participants_read_visible_events
on public.event_participants for select to anon, authenticated
using (exists (
  select 1
  from public.events e
  join public.sports s on s.id = e.sport_id and s.is_active
  where e.id = event_id
    and (e.competition_id is null or exists (
      select 1 from public.competitions c
      where c.id = e.competition_id and c.is_active
    ))
));
`;

const APP_AUTH_SQL = `
-- App-native auth (no Supabase Auth dependency). Additive/idempotent.
create table if not exists public.app_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  display_name text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.app_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.app_users(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists public.app_user_roles (
  user_id uuid not null references public.app_users(id) on delete cascade,
  role_name text not null,
  granted_at timestamptz not null default now(),
  primary key (user_id, role_name)
);

create table if not exists public.password_reset_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.app_users(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_app_sessions_token_hash on public.app_sessions(token_hash);
create index if not exists idx_app_sessions_user_id on public.app_sessions(user_id);
create index if not exists idx_app_sessions_expires_at on public.app_sessions(expires_at);
create index if not exists idx_password_reset_tokens_hash on public.password_reset_tokens(token_hash);
create index if not exists idx_password_reset_tokens_user on public.password_reset_tokens(user_id);
`;

const APP_FEATURES_SQL = `
create table if not exists public.communities (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  sport_slug text,
  visibility text not null default 'public' check (visibility in ('public','private')),
  is_active boolean not null default true,
  created_by uuid references public.app_users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.community_members (
  community_id uuid not null references public.communities(id) on delete cascade,
  user_id uuid not null references public.app_users(id) on delete cascade,
  role text not null default 'member' check (role in ('member','moderator','owner')),
  joined_at timestamptz not null default now(),
  primary key (community_id, user_id)
);
create table if not exists public.community_posts (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references public.communities(id) on delete cascade,
  author_id uuid references public.app_users(id) on delete set null,
  title text,
  body text not null,
  status text not null default 'visible' check (status in ('visible','hidden','deleted')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.follows (
  user_id uuid not null references public.app_users(id) on delete cascade,
  entity_type text not null check (entity_type in ('sport','team','competition','community')),
  entity_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, entity_type, entity_id)
);
create table if not exists public.bookmarks (
  user_id uuid not null references public.app_users(id) on delete cascade,
  entity_type text not null check (entity_type in ('event','article','post')),
  entity_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, entity_type, entity_id)
);
create table if not exists public.notification_preferences (
  user_id uuid primary key references public.app_users(id) on delete cascade,
  email_enabled boolean not null default false,
  push_enabled boolean not null default false,
  product_updates boolean not null default true,
  followed_events boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references public.app_users(id) on delete set null,
  action text not null,
  entity_type text,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_user_id uuid references public.app_users(id) on delete set null,
  entity_type text not null check (entity_type in ('post','article','user','community')),
  entity_id text not null,
  reason text not null,
  details text,
  status text not null default 'open' check (status in ('open','reviewing','resolved','dismissed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.app_users(id) on delete cascade,
  kind text not null,
  title text not null,
  body text,
  href text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_community_members_user on public.community_members(user_id);
create index if not exists idx_community_posts_community on public.community_posts(community_id, created_at desc);
create index if not exists idx_follows_user on public.follows(user_id);
create index if not exists idx_bookmarks_user on public.bookmarks(user_id);
create index if not exists idx_audit_logs_created on public.audit_logs(created_at desc);
create index if not exists idx_reports_status on public.reports(status, created_at desc);
create index if not exists idx_notifications_user on public.notifications(user_id, created_at desc);
`;

const SPORTS_SEED_SQL = `-- Sporteefied initial sports taxonomy seed (extensible; no live-data guarantee per sport)
insert into sports (slug, name, category) values
  ('football', 'Football', 'team'),
  ('basketball', 'Basketball', 'team'),
  ('cricket', 'Cricket', 'bat-and-ball'),
  ('tennis', 'Tennis', 'racket'),
  ('rugby', 'Rugby', 'team'),
  ('american-football', 'American Football', 'team'),
  ('baseball', 'Baseball', 'bat-and-ball'),
  ('ice-hockey', 'Ice Hockey', 'team'),
  ('formula-1', 'Formula 1', 'motorsport'),
  ('motogp', 'MotoGP', 'motorsport'),
  ('boxing', 'Boxing', 'combat'),
  ('mma', 'MMA', 'combat'),
  ('athletics', 'Athletics', 'athletics'),
  ('golf', 'Golf', 'individual'),
  ('cycling', 'Cycling', 'individual'),
  ('swimming', 'Swimming', 'aquatic'),
  ('esports', 'Esports', 'mind')
on conflict (slug) do nothing;
`;

function getDatabaseUrl() {
  return (
    process.env.POSTGRES_URL_NON_POOLING ||
    process.env.SUPABASE_DB_URL ||
    process.env.POSTGRES_URL ||
    null
  );
}

async function main() {
  const connectionString = getDatabaseUrl();
  if (!connectionString) {
    console.log('[bootstrap-db] No Postgres URL configured; skipping schema bootstrap.');
    return;
  }

  const require = createRequire(import.meta.url);
  const pg = require('pg');
  // Strip sslmode from the URL so our explicit ssl config is not overridden by
  // pg-connection-string's sslmode=require -> verify-full mapping.
  const cleanUrl = connectionString.replace(/([?&])sslmode=[^&]*(&?)/g, (_, p1, p2) =>
    p2 ? p1 : '',
  );
  const client = new pg.Client({
    connectionString: cleanUrl,
    ssl: { rejectUnauthorized: false },
  });

  try {
    await client.connect();
    console.log('[bootstrap-db] Connected. Applying Sporteefied schema/seed...');
    await client.query(FOUNDATION_SQL);
    try {
      await client.query(AUTH_RLS_SQL);
    } catch (e) {
      console.warn(`[bootstrap-db] Auth/RLS SQL skipped (non-Supabase DB or already applied): ${e.message?.slice(0, 200)}`);
    }
    await client.query(APP_AUTH_SQL);
    await client.query(APP_FEATURES_SQL);
    await client.query(SPORTS_SEED_SQL);
    const res = await client.query(
      'select count(*)::int as count from public.sports where is_active = true',
    );
    console.log(`[bootstrap-db] Done. Active sports: ${res.rows?.[0]?.count ?? 'unknown'}.`);
  } finally {
    await client.end().catch(() => {});
  }
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : String(error);
  const safe = message.replace(/postgres(ql)?:\/\/[^\s]+/g, '[redacted-db-url]');
  console.error(`[bootstrap-db] Failed: ${safe}`);
  // Do not fail the build if the DB is temporarily unreachable; the runtime
  // self-bootstrap path can retry on first request.
  process.exit(0);
});
