# Sporteefied — Phase 0 Security, Privacy & Moderation Baseline

> Status: **Draft (Phase 0)**  
> Date: 2026-12-13  
> Rule: Security/moderation are foundation requirements, not launch-afterthoughts. No secrets in clients. No open UGC without moderation lifecycle.

## 1. Security baseline

### 1.1 Authentication & authorization
- Auth provider: Supabase Auth or equivalent $0-compatible option (finalized in P0-10/P1).
- Registration/sign-in/recovery/sign-out flows required; email verification where applicable.
- RBAC roles: visitor, registered, contributor, editor, moderator, admin, system_service.
- Server-side authorization on every protected endpoint/action (no client-only checks).
- Admin accounts require stronger controls (MFA when available; least privilege; audited).
- Session/token handling: secure storage (httpOnly cookie/web as appropriate; secure mobile storage), refresh/expiry, revocation.
- Rate limits on auth endpoints; brute-force/credential-stuffing protections.

### 1.2 Data protection
- PostgreSQL with least-privilege roles; RLS policies where supported.
- Public can read only public content; users access only own private data; mods/admins by role.
- Provider secrets stored server-side only (env/secret store), never in web/mobile code.
- PII minimization: collect only required account/profile data.
- Encryption in transit (TLS). Rely on platform/provider encryption at rest; verify in deployment choice.
- Backups and restore test required before launch (P7).

### 1.3 API & app security
- Input validation on all endpoints (shared schemas where possible).
- Parameterized DB queries / ORM-safe queries only.
- CORS allowlist (known web origins only).
- CSRF protection for cookie-based web auth flows.
- Secure headers/CSP where applicable.
- Safe errors (no stack traces/secrets).
- Rate limiting by endpoint class (public/auth/write/admin/ingestion).
- File upload validation (type, size, filename) if/when enabled.
- Dependency/secret scanning in CI (Dependabot/npm audit/pip-audit/gitleaks or equivalent free tools).

### 1.4 Threat model (initial)

| Threat | Surface | Control |
|---|---|---|
| IDOR/BOLA | user/profile/bookmark/notification endpoints | ownership checks + RLS + tests |
| Privilege escalation | admin/mod/editor endpoints | server-side RBAC + audit |
| XSS | article/community/user content | output encoding/sanitization/CSP |
| CSRF | web auth/session actions | CSRF tokens/same-site cookies |
| SSRF | ingestion/fetchers | URL allowlist/validation, no internal network access |
| Injection | DB/search | parameterized queries, validation |
| Credential stuffing | auth | rate limit, lockout/backoff, MFA for admin |
| Secret leakage | repo/client/logs | secret scanning, env-only secrets |
| Spam/abuse | posts/comments/reports | rate limits, moderation, duplicate detection |
| Supply-chain vuln | deps | scanning, pinned versions, updates |
| Provider compromise/bad feed | ingestion | validate/sanitize, isolate failures, size limits |

## 2. Privacy baseline (GDPR-aware, global audience)

### 2.1 Data map (initial)

| Data | Purpose | Access | Retention (proposed) |
|---|---|---|---|
| Account email/auth ID | auth/account | user, admin (limited) | account lifetime + legal minimum |
| Profile (display name, avatar, bio) | user identity | public per settings | until changed/deleted |
| Follows/bookmarks/preferences | personalization | user only | until removed/account deleted |
| Device tokens | push notifications | user/system | until revoked/expired |
| UGC (posts/comments/reports) | community/moderation | per visibility/role | per moderation/retention policy |
| Audit/moderation logs | security/compliance | admin/moderator (scoped) | defined retention window |
| Analytics events | product improvement | internal aggregate | minimal, time-bounded |

### 2.2 Privacy controls
- Data minimization; no collection without purpose.
- Privacy policy + terms + community rules published before public launch.
- Account deletion request path; define export basics.
- User notification/privacy preferences.
- No PII in logs/analytics events.
- Third-party processors documented (Supabase, Vercel/CF, Firebase, Sentry, etc.) with terms/DPA review.
- Consent/notice where required (especially notifications/cookies/analytics by jurisdiction).

## 3. Moderation & trust/safety baseline

### 3.1 Community rules (must be published before UGC enabled)
Harassment/targeted abuse; threats/intimidation; hate speech; spam/scams; impersonation; illegal content; copyright infringement; personal information exposure (doxxing); manipulated/deceptive content; repeated disruptive behaviour.

### 3.2 Moderation workflow

```text
User reports content
  -> report enters moderation queue (category + details + target snapshot)
  -> moderator reviews content + context
  -> decision:
      - no violation: dismiss/close
      - violation: action (remove/restrict/warn/suspend/ban)
  -> record action + audit trail
  -> notify relevant parties where appropriate
  -> appeal/review path (if enabled)
```

### 3.3 Moderation capabilities (admin)
- Report queue, categories, filters, status.
- Content review with context (user history, prior reports).
- Actions: remove, restrict, warn, temporary suspend, ban.
- Moderator notes, action history, audit trail.
- Appeals/review requests (policy TBD).
- User/content search for moderation.

### 3.4 Anti-abuse controls
- Rate limits on posts/comments/reports/follows.
- Duplicate-content detection (basic).
- Spam filtering (rules first; ML assist later, human review required).
- New-account limits / verification controls as needed.
- Suspicious repeated-action throttles.
- Audit logs for all moderation/admin actions.

### 3.5 UGC launch gate
No public UGC until: rules published, report flow works, moderator queue/actions work, audit logs work, rate limits active, admin roles tested.

## 4. Security verification checklist (pre-launch)

- [ ] Auth tests (signup/signin/recovery/logout/session expiry/revocation).
- [ ] Authorization tests (role/ownership/IDOR/BOLA).
- [ ] RLS/policy tests.
- [ ] API security tests (validation, rate limit, CORS, error safety).
- [ ] File upload validation tests (if enabled).
- [ ] Dependency vulnerability scan.
- [ ] Secret scan.
- [ ] Backup restore test.
- [ ] Abuse/rate-limit tests.
- [ ] Admin access review.
- [ ] Moderation workflow E2E test.

## 5. Product decisions affecting this baseline

- OD-02 decided (2026-12-13): anonymous visitors may read public content; private data and protected actions remain authenticated/RLS-gated.
- OD-03 decided (2026-12-13): email/password, email OTP/magic link, and configured Supabase OAuth; phone/SMS remains excluded pending a $0-compliant delivery option. Hosted Auth/email/provider configuration and integration tests remain outstanding.
- UGC publishing/approval model (OD-04/OD-12).
- Messaging/chat (OD-05) — major safety/privacy impact if added.
- Predictions/prizes (OD-06) — regulatory impact possible.
- Languages/locales for policies/moderation (OD-07).
- Deployment/platform choices affecting logs/backups/secrets (OD-15).
