# Backup & Restore Runbook (Sporteefied)

## Scope
- **App code**: GitHub (`CyberElias-TechPros/Sport`, branch `arena/689d1019-sport` / `main` as merged).
- **Production DB**: Postgres/Supabase used by Vercel env (`POSTGRES_*` / `SUPABASE_*`). Contains users, articles, events, follows, reports, audit logs.
- **Deployments**: Vercel project `sporteefied` (team `team_wXBpq3wwk44Nx92oxzOakpjj`, project `prj_DcztmX0Nrbev9t1tOpLgj12idnO9`).

## Backups

### Database (recommended)
1. Use Supabase/Postgres automated daily backups (enable in provider dashboard).
2. Before risky migrations, take a manual backup:
   - `pg_dump --format=custom --no-owner --no-privileges "$POSTGRES_URL_NON_POOLING" > sporteefied-$(date +%F).dump`
3. Store dumps in encrypted object storage (not in git).

### What to back up
- Full DB dump (schema + data).
- Vercel env var inventory (names only in docs; secrets in a password manager).
- Admin/ops docs in `docs/`.

## Restore

### Database restore
1. Provision a clean Postgres database (or restore point-in-time via Supabase).
2. Restore dump:
   - `pg_restore --clean --if-exists --no-owner --no-privileges --dbname "$POSTGRES_URL_NON_POOLING" sporteefied-YYYY-MM-DD.dump`
3. Run app bootstrap (idempotent) by hitting any page/API that calls bootstrap, or run the SQL in `supabase/migrations/` and `supabase/seeds/0001_sports_seed.sql`.
4. Verify:
   - `/api/health` reports db configured/healthy.
   - `/news` and `/sports` load.
   - Auth sign-in works.

### App/deploy restore
1. Revert or redeploy a known-good commit in Vercel.
2. Confirm env vars exist (DB, Brevo, NEXT_PUBLIC_SITE_URL, ADMIN_EMAILS, CRON_SECRET).
3. Run admin ingestion to repopulate scores/news.

## Operational checks
- Ingestion cron: `GET /api/cron/ingest-rss` (Vercel cron, daily 06:00 UTC, requires `CRON_SECRET`).
- Admin manual ingestion: Admin dashboard -> Run all free ingestion.
- If content is empty: run ingestion; editorial starter is auto-seeded by bootstrap when no published editorial exists.

## Notes
- Never commit DB dumps or secrets.
- External news is stored as headline/summary/link metadata only; full third-party bodies are not copied.
