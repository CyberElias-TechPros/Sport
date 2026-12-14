create extension if not exists pgtap with schema extensions;

begin;
set local search_path = public, extensions;
-- pgTAP assertions run after role switches; these test-only grants roll back below.
grant usage on schema extensions to anon, authenticated;
grant execute on all functions in schema extensions to anon, authenticated;
select plan(17);

-- Fixtures live in this transaction and are rolled back after pgTAP completes.
create table public.rls_default_acl_probe (id integer primary key);
create sequence public.rls_default_acl_probe_seq;
create function public.rls_default_acl_probe()
returns integer
language sql
immutable
as $$
  select 1;
$$;
insert into public.sports (id, slug, name, category, is_active)
values ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'rls-hidden-sport', 'Hidden Sport', 'other', false);

insert into public.competitions (id, sport_id, name, slug, is_active)
select
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
  id,
  'Hidden Competition',
  'rls-hidden-competition',
  false
from public.sports
where slug = 'football';

insert into public.events (id, sport_id, competition_id, start_time_utc, status)
select
  'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
  sport_id,
  id,
  '2026-12-13T12:00:00Z',
  'scheduled'
from public.competitions
where slug = 'rls-hidden-competition';

insert into public.event_participants (id, event_id, participant_type, name)
values (
  'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
  'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
  'entrant',
  'Hidden entrant'
);

insert into public.articles (type, title, slug, status, body)
values
  ('external', 'Published link-only story', 'rls-published-story', 'published', null),
  ('editorial', 'Draft story', 'rls-draft-story', 'draft', 'Internal draft body');

insert into auth.users (
  id,
  aud,
  role,
  email,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at
)
values
  (
    '11111111-1111-4111-8111-111111111111',
    'authenticated',
    'authenticated',
    'rls-fan@sporteefied.example',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"display_name":"RLS test fan"}'::jsonb,
    now(),
    now()
  ),
  (
    '22222222-2222-4222-8222-222222222222',
    'authenticated',
    'authenticated',
    'rls-private@sporteefied.example',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"display_name":"Private test profile"}'::jsonb,
    now(),
    now()
  );

update public.user_profiles
set visibility = 'private'
where user_id in (
  '11111111-1111-4111-8111-111111111111',
  '22222222-2222-4222-8222-222222222222'
);

set local role anon;
select ok(exists (select 1 from public.sports where slug = 'football'), 'guests can read active sports');
select is((select count(*)::integer from public.sports where slug = 'rls-hidden-sport'), 0, 'guests cannot read inactive sports');
select is((select count(*)::integer from public.articles where slug = 'rls-published-story'), 1, 'guests can read published articles');
select is((select count(*)::integer from public.articles where slug = 'rls-draft-story'), 0, 'guests cannot read draft articles');
select throws_ok(
  'select count(*) from public.providers',
  '42501',
  'permission denied for table providers',
  'guests cannot read provider configuration'
);
select throws_ok(
  'select count(*) from public.rls_default_acl_probe',
  '42501',
  'permission denied for table rls_default_acl_probe',
  'future public-schema tables stay private by default'
);
select throws_ok(
  $$select pg_catalog.nextval('public.rls_default_acl_probe_seq')$$,
  '42501',
  'permission denied for sequence rls_default_acl_probe_seq',
  'future public-schema sequences stay private by default'
);
select throws_ok(
  'select public.rls_default_acl_probe()',
  '42501',
  'permission denied for function rls_default_acl_probe',
  'future public-schema functions stay private by default'
);
select throws_ok(
  'select count(*) from public.user_roles',
  '42501',
  'permission denied for table user_roles',
  'guests cannot read role assignments'
);
select is((select count(*)::integer from public.user_profiles where user_id = '11111111-1111-4111-8111-111111111111'), 0, 'guests cannot read private profiles');
select is((select count(*)::integer from public.events where id = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc'), 0, 'guests cannot read events in inactive competitions');
select is((select count(*)::integer from public.event_participants where event_id = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc'), 0, 'event participants inherit parent event visibility');

reset role;
select set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', true);
select set_config('request.jwt.claims', '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated","aud":"authenticated"}', true);
set local role authenticated;
select is((select count(*)::integer from public.user_profiles where user_id = '11111111-1111-4111-8111-111111111111'), 1, 'authenticated users can read their own private profile');
select is((select count(*)::integer from public.user_profiles where user_id = '22222222-2222-4222-8222-222222222222'), 0, 'authenticated users cannot read another private profile');
select is((select count(*)::integer from public.user_roles ur join public.roles r on r.id = ur.role_id where ur.user_id = '11111111-1111-4111-8111-111111111111' and r.name = 'registered'), 1, 'new Auth users receive only the registered role');
update public.user_profiles set display_name = 'Updated test fan' where user_id = '11111111-1111-4111-8111-111111111111';
select is((select display_name from public.user_profiles where user_id = '11111111-1111-4111-8111-111111111111'), 'Updated test fan', 'authenticated users can update their own profile');
select throws_ok(
  $$insert into public.user_roles (user_id, role_id) select '11111111-1111-4111-8111-111111111111', id from public.roles where name = 'admin'$$,
  '42501',
  'new row violates row-level security policy for table "user_roles"',
  'ordinary users cannot grant themselves staff roles'
);

reset role;
select * from finish();
rollback;
