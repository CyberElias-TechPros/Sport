# Sporteefied — Phase 0 Database & API Technical Specification

> Status: **Draft (Phase 0 blueprint)**  
> Date: 2026-12-13  
> Rule: Provider-independent model. External IDs never primary. Backend owns business logic. No provider secrets in clients.

## 1. Design goals

- Support multi-sport taxonomy and sport-specific scoring/stats without schema redesign.
- One authoritative Sporteefied PostgreSQL database.
- Shared, versioned API contracts for web + Android.
- Provider-agnostic ingestion with provenance and dedup.
- Security by default (RLS/least privilege, server-side authz, audit logs).

## 2. Core data model

### 2.1 Modeling rules

- Use UUID primary keys (`id`) for all internal entities.
- Store external provider IDs only in `provider_mappings` (and optional raw ingest logs), never as primary keys.
- Timestamps in UTC (`created_at`, `updated_at`, `source_updated_at`, `last_synced_at`).
- Soft-delete/archive where history matters (`deleted_at` / status). No hard delete for historical events/editorial records without retention policy.
- Use enums/check constraints for statuses.
- JSONB only for sport-specific/variable payloads (`sport_specific_event_data`, provider raw metadata) — not as a substitute for core relations.

### 2.2 Domains and proposed tables

#### Identity / access
| Table | Key fields (proposed) | Notes |
|---|---|---|
| users | id, auth_provider_user_id, email, status, created_at | Mirrors auth provider identity |
| user_profiles | user_id (PK/FK), display_name, handle, avatar_asset_id, bio, country, timezone, visibility | Public/private profile fields |
| roles | id, name, description | visitor/registered/contributor/editor/moderator/admin/system_service |
| user_roles | user_id, role_id, granted_by, granted_at | Many-to-many |
| permissions | id, key, description | e.g. `article:publish`, `moderation:action` |
| role_permissions | role_id, permission_id | RBAC |
| user_sessions | id, user_id, device_info, created_at, expires_at, revoked_at | If needed beyond auth provider |
| user_preferences | user_id, locale, theme, notifications_json, privacy_json | Settings |

#### Sports catalog
| Table | Key fields | Notes |
|---|---|---|
| sports | id, slug, name, category_id, is_active, display_config_json | Extensible |
| sport_categories | id, slug, name | team/bat-and-ball/racket/motorsport/combat/etc. |
| countries | id, code, name | ISO code |
| competitions | id, sport_id, country_id, name, slug, level, is_active | League/tournament/cup |
| seasons | id, competition_id, name, start_date, end_date, is_current |  |
| teams | id, sport_id, country_id, name, short_name, slug, logo_asset_id, is_active |  |
| players | id, sport_id, country_id, full_name, short_name, slug, dob, photo_asset_id, is_active |  |
| team_memberships | id, team_id, player_id, season_id, role, from_date, to_date |  |
| competition_participants | id, competition_id, season_id, participant_type, team_id/player_id, status | Flexible participant |

#### Events / stats
| Table | Key fields | Notes |
|---|---|---|
| events | id, sport_id, competition_id, season_id, start_time_utc, venue, status, round, source_last_synced_at | Shared event |
| event_participants | id, event_id, participant_type, team_id/player_id, side/home_away, display_order | Teams or individuals |
| event_status_history | id, event_id, status, changed_at, source_provider_id | Audit/status timeline |
| event_scores | id, event_id, participant_id, score_type, value, period, recorded_at | Flexible scoring |
| event_statistics | id, event_id, participant_id/player_id, stat_key, stat_value, unit, period, source_provider_id, recorded_at | Sport-aware |
| event_periods | id, event_id, period_type, period_number, home_value, away_value | Sets/quarters/innings |
| standings | id, competition_id, season_id, participant_id, rank, played, won, lost, drawn, points, stats_json | stats_json for sport-specific |
| sport_specific_event_data | event_id (PK/FK), sport_id, data_json, schema_version | Extension point |

#### Media / editorial
| Table | Key fields | Notes |
|---|---|---|
| articles | id, type(external/editorial), title, slug, summary, body, status, author_id, source_name, source_url, canonical_url, published_at, updated_at | External items usually have no full body |
| article_versions | id, article_id, version, title, body, summary, editor_id, created_at | Version history |
| authors | id, user_id, display_name, bio |  |
| categories | id, slug, name |  |
| tags | id, slug, name, type(sport/team/player/topic) |  |
| article_tags | article_id, tag_id |  |
| media_assets | id, owner_type, owner_id, kind(image/video/link), url, storage_key, alt_text, attribution, rights_status, created_at | Rights-aware |
| content_sources | id, name, type(rss/api/manual), homepage_url, terms_url, license_notes, allowed_fields_json, attribution_text, active | Rights register link |
| source_licenses | id, content_source_id, license_type, terms_url, summary, reviewed_at, reviewer |  |
| external_content_links | id, article_id, external_id, url, publisher, fetched_at |  |

#### Community
| Table | Key fields | Notes |
|---|---|---|
| communities | id, slug, name, sport_id, team_id, competition_id, visibility, rules_text, status |  |
| community_memberships | community_id, user_id, role, joined_at, status |  |
| posts | id, community_id, author_user_id, title, body, status, created_at, updated_at |  |
| comments | id, post_id/article_id, parent_comment_id, author_user_id, body, status, created_at |  |
| reactions | id, target_type, target_id, user_id, reaction_type, created_at | If enabled |
| polls | id, community_id/post_id, question, status, closes_at |  |
| poll_options | id, poll_id, label, sort_order |  |
| poll_votes | id, poll_id, option_id, user_id, created_at | Unique per poll/user |
| content_reports | id, reporter_user_id, target_type, target_id, reason, details, status, created_at |  |
| moderation_actions | id, report_id, moderator_user_id, action, reason, notes, created_at | Auditable |

#### Personalization / ops
| Table | Key fields | Notes |
|---|---|---|
| user_follows | id, user_id, entity_type, entity_id, created_at | sport/team/player/competition/community |
| bookmarks | id, user_id, article_id/event_id, created_at |  |
| notification_preferences | user_id, channel, entity_type, event_type, enabled |  |
| notifications | id, user_id, type, title, body, target_type, target_id, read_at, created_at |  |
| device_tokens | id, user_id, platform, token, last_seen_at, revoked_at | FCM tokens |
| providers | id, name, type(sports/news), base_url, terms_url, status, enabled |  |
| provider_credentials | id, provider_id, secret_ref, scope | Secret ref only; never expose |
| provider_mappings | id, provider_id, entity_type, external_id, internal_id, last_synced_at, payload_hash | Unique(provider_id,entity_type,external_id) |
| ingestion_jobs | id, provider_id, job_type, status, started_at, finished_at, error_summary |  |
| ingestion_logs | id, job_id, level, message, details_json, created_at |  |
| audit_logs | id, actor_type, actor_id, action, target_type, target_id, metadata_json, created_at |  |

## 3. Relationships (summary)

- sports 1..* competitions 1..* seasons 1..* events
- events 1..* event_participants -> teams/players
- events 1..* event_scores/event_statistics/event_periods/sport_specific_event_data
- articles *..* tags via article_tags; articles -> authors/content_sources/media_assets
- communities 1..* posts 1..* comments
- users 1..* follows/bookmarks/notifications/device_tokens/reports
- providers 1..* provider_mappings/ingestion_jobs

## 4. Indexing & constraints (minimum)

- Unique: `sports.slug`, `teams.slug`, `players.slug`, `articles.slug`, `communities.slug`, `provider_mappings(provider_id,entity_type,external_id)`, `poll_votes(poll_id,user_id)`, `user_follows(user_id,entity_type,entity_id)`.
- Indexes: events(start_time_utc,status,sport_id), articles(published_at,status), article_tags(tag_id), provider_mappings(internal_id), ingestion_jobs(provider_id,status,started_at), notifications(user_id,read_at,created_at).
- FKs on all core relations.
- Check constraints for enums/statuses.

## 5. RLS / access control (Supabase/Postgres)

- Public read: published articles, public sports/entities/events, public community content (as policy allows).
- User-owned read/write: own profile/preferences/follows/bookmarks/notification prefs/device tokens (with limits).
- Moderator/editor/admin: role-gated policies via `user_roles`/`role_permissions` checks.
- Service role: ingestion/moderation workers use server-side service credentials only.
- No direct client access to `provider_credentials`, raw secrets, or unrestricted audit logs.
- All policy changes reviewed and tested (P1/P7).

## 6. Provider mapping & ingestion flow

```text
source (RSS/API/dataset)
  -> fetch (scheduled worker; conditional GET/ETag; rate limit)
  -> validate (schema/required fields)
  -> normalize (Sporteefied model)
  -> map external IDs (provider_mappings)
  -> dedupe (canonical URL/hash/entity key)
  -> upsert DB + provenance/last_synced_at
  -> log job result/errors/retries
```

Rules:
- Never expose provider keys to web/Android.
- Cache responses; respect rate limits/backoff.
- On failure: isolate provider, keep last good data, mark stale.
- Store only rights-permitted content fields.

## 7. API specification (v1, proposed)

Base: `/api/v1` (REST, JSON). Auth: bearer/session token (Supabase Auth or equivalent). All protected endpoints enforce server-side authz.

### 7.1 Conventions

- Pagination: `?cursor=` or `?page=&limit=` (pick one consistently; prefer cursor for feeds).
- Filtering: `?sport=`, `?competition=`, `?team=`, `?status=`, `?from=`, `?to=`, `?q=`.
- Errors: `{ "error": { "code": "STRING", "message": "Safe message", "details": [] } }`
- IDs: internal UUIDs only.
- Timestamps: ISO 8601 UTC.
- Idempotency: POST endpoints that create side effects accept idempotency key where useful.

### 7.2 Endpoints (initial)

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| GET | /sports | public | List sports |
| GET | /sports/:slug | public | Sport detail |
| GET | /competitions | public | List competitions |
| GET | /competitions/:id | public | Competition detail |
| GET | /competitions/:id/standings | public | Standings (if available) |
| GET | /events | public | List events (filters) |
| GET | /events/:id | public | Event detail/scores/stats |
| GET | /teams/:id | public | Team detail |
| GET | /players/:id | public | Player detail |
| GET | /news | public | List articles |
| GET | /news/:slug | public | Article detail |
| GET | /search | public | Unified search |
| GET | /communities | public/optional auth | List communities |
| GET | /communities/:slug | public/optional auth | Community detail/feed |
| POST | /communities/:id/join | user | Join community |
| DELETE | /communities/:id/join | user | Leave community |
| POST | /posts | user | Create post |
| PATCH | /posts/:id | owner/mod | Edit/moderate post |
| POST | /comments | user | Create comment |
| POST | /reports | user | Report content |
| GET | /me | user | Current profile/preferences |
| PATCH | /me | user | Update profile/preferences |
| GET | /me/follows | user | List follows |
| POST | /follows | user | Follow entity |
| DELETE | /follows/:id | user | Unfollow |
| GET | /me/bookmarks | user | List bookmarks |
| POST | /bookmarks | user | Add bookmark |
| DELETE | /bookmarks/:id | user | Remove bookmark |
| GET | /notifications | user | List notifications |
| POST | /notifications/read | user | Mark read |
| POST | /devices/register | user | Register FCM token |
| POST | /admin/articles | editor/admin | Create article |
| PATCH | /admin/articles/:id | editor/admin | Update article |
| POST | /admin/articles/:id/publish | editor/admin | Publish |
| GET | /admin/moderation/reports | moderator/admin | Moderation queue |
| POST | /admin/moderation/actions | moderator/admin | Take moderation action |
| GET | /admin/ingestion/jobs | admin | Job health |
| POST | /admin/providers/:id/sync | admin/system | Trigger sync (controlled) |

### 7.3 API security requirements

- Validate all inputs (schema validation in backend).
- Rate limit public/auth/write/admin endpoints separately.
- RBAC + ownership checks before data access/mutation.
- Safe error messages (no stack traces/secrets).
- CORS allowlist for known web origins.
- Audit admin/moderation/provider actions.

### Repository-side implementation note (P1)

`packages/validation` now exports shared UUID/slug/event/sport schemas, a strict bearer-header parser, error-detail normalization, and a bounded candidate cursor-pagination schema. The API currently consumes the bearer parser; the public routes do not yet consume the pagination schema. The cursor-vs-offset choice remains open until an API-wide P1 decision is recorded. The current `/sports` route is explicitly labeled sample data; `/events` and `/news` remain empty until their later data/editorial phases.

## 8. Migration & versioning

- Migrations in `supabase/migrations` (forward-only in prod; tested rollback where safe).
- API versioned (`/api/v1`); breaking changes require v2 or additive strategy.
- Schema changes require: migration, type updates, contract tests, docs update.

## 9. Phase 0 exit criteria for DB/API spec

- [ ] Entity domains cover sports + editorial + community + ops.
- [ ] Shared-event + sport-specific extension model documented.
- [ ] Provider mapping/provenance rules documented.
- [ ] RLS/least-privilege approach documented.
- [ ] Initial endpoint contract documented.
- [ ] Open questions listed (see below).

## 10. Open questions

- Supabase Auth is selected for the initial implementation; OD-03 methods are email/password, email OTP/magic link, and configurable OAuth. Hosted project/provider configuration remains unverified.
- Search implementation detail (Postgres FTS first) — P1/P4.
- Reactions/predictions tables enabled or deferred — OD-06.
- Media storage provider (Supabase Storage vs S3-compatible) within $0 limits — P0-10.
- Cursor vs offset pagination standard — P1.
