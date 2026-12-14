# Database (PostgreSQL / Supabase)

This folder holds SQL migrations, seeds, and RLS policies for Sporteefied.

## Principles
- PostgreSQL is the authoritative data store.
- External provider IDs are never primary keys; use `provider_mappings`.
- Store provenance (`provider_id`, `source_url`, `external_id`, `last_synced_at`).
- Timestamps in UTC.
- No hard delete for historical events/editorial records without retention policy.
- RLS/least privilege for all user-facing access.

## Layout
- `migrations/` — ordered SQL migrations (`0001_...sql`)
- `seeds/` — development seed data
- `policies/` — RLS policies (or include in migrations per workflow)

## Local / Supabase workflow (P1-06/P1-07)
When Supabase CLI/project is configured:
```bash
supabase init
supabase link --project-ref <ref>
supabase db push   # or migration apply workflow
```

Until then, migrations are kept as plain SQL and reviewed in PRs.
