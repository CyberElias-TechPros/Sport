-- P1-08 / P1-09: Supabase Auth profile bootstrap and least-privilege RLS.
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
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges revoke execute on functions from public, anon, authenticated;
-- Keep extension functions (including pgTAP in local DB tests) callable as usual;
-- extension schemas are not exposed by the PostgREST API configuration.
alter default privileges in schema extensions grant execute on functions to public;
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
