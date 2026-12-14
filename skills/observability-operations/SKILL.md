# Skill: Observability & Operations

- **ID:** F2
- **Slug:** `observability-operations`
- **Phase:** P1,P2,P7 (primary), all phases
- **$0 constraint:** applies (use free/open-source tooling and free-tier services only; no paid production dependency).

## Purpose
Structured logs, error tracking, metrics/alerts, job health, runbooks, incident response.

## Sporteefied application
Monitor ingestion jobs/provider freshness/failures, Sentry errors, quota exhaustion; runbooks for provider outage/bad feed/schema drift.

## Free-tier / $0 constraints
- Prefer open-source, self-hostable, or free-tier tools with documented limits.
- No secrets in frontend/client code. No paid API dependency for production-critical path.
- Keep usage within free quotas (DB/storage/egress/build minutes/requests/cron frequency).
- For data sources: verify license/ToS allows the intended use; keep attribution and link-out where required.
- Document limits + fallback when a free ceiling is reached.

## Checklist
- [ ] Implement structured logs with correlation/request IDs (no PII/secrets).
- [ ] Set up error tracking (Sentry free tier) for web/mobile/backend/workers.
- [ ] Track ingestion job health: success/fail/retry/lag, last sync, provider status/freshness.
- [ ] Create dashboards/alerts for error spikes, job failures, quota exhaustion, stale data.
- [ ] Write runbooks: provider outage, bad feed/schema drift, DB quota, auth incident.
- [ ] Monitor uptime/latency within free-tier tooling (no invented SLA).
- [ ] Add audit-log review for admin/moderation actions.

## Top 10 reference repos (GitHub)

| # | Repo | Stars | License | Why relevant |
|---:|---|---:|---|---|
| 1 | [grafana/grafana](https://github.com/grafana/grafana) | 78530 | AGPL-3.0 | The open and composable observability and data visualization platform. Visualize metrics, logs, and traces from multiple sources like Prometheus, Loki, Elasticsearch, InfluxDB, Postgres and many more. |
| 2 | [SigNoz/signoz](https://github.com/SigNoz/signoz) | 32843 | NOASSERTION | SigNoz is an open-source, OpenTelemetry-native observability platform for your team and their AI agents. Get logs, metrics, and traces in one tool with features like APM, distributed tracing, log management, infra monitoring, etc. Combined with SigNoz MCP and a native AI teammate (in SigNoz Cloud) it helps you build more resilient apps. |
| 3 | [openobserve/openobserve](https://github.com/openobserve/openobserve) | 23406 | AGPL-3.0 | Open source observability platform for logs, metrics, traces, RUM (web, android, ios), Session replay, pipelines, SLO and LLM observability. A sophisticated, simple and highly performant alternative to Datadog, Splunk, and Elasticsearch with 140x lower storage costs and single binary deployment. |
| 4 | [ClickHouse/ClickStack](https://github.com/ClickHouse/ClickStack) | 10119 | MIT | Resolve production issues, fast. An open source observability platform unifying session replays, logs, metrics, traces and errors powered by ClickHouse and OpenTelemetry. |
| 5 | [coroot/coroot](https://github.com/coroot/coroot) | 8050 | Apache-2.0 | Coroot is an open-source observability and APM tool with AI-powered Root Cause Analysis. It combines metrics, logs, traces, continuous profiling, and SLO-based alerting with predefined dashboards and inspections. |
| 6 | [GreptimeTeam/greptimedb](https://github.com/GreptimeTeam/greptimedb) | 6895 | Apache-2.0 | The open-source observability database. One columnar engine for metrics, logs, and traces, on object storage. |
| 7 | [uptrace/uptrace](https://github.com/uptrace/uptrace) | 4324 | AGPL-3.0 | Open source APM: OpenTelemetry traces, metrics, and logs |
| 8 | [parseablehq/parseable](https://github.com/parseablehq/parseable) | 2599 | AGPL-3.0 | Parseable is an open source, unified infrastructure observability platform built in Rust on a data lake architecture. It tracks logs, metrics, traces, and events across apps, agents, and systems, reducing storage costs by up to 90% through columnar telemetry compression. |
| 9 | [rustrak/rustrak](https://github.com/rustrak/rustrak) | 2180 | AGPL-3.0 | Self-hosted, open-source Sentry alternative in Rust. Error tracking, performance, logs and AI agent traces in one small container that works with the Sentry SDKs. SQLite or PostgreSQL. |
| 10 | [gotempsh/temps](https://github.com/gotempsh/temps) | 1000 | Apache-2.0 | AI-native open-source alternative to Vercel + Sentry + PostHog + Pingdom + Resend + E2B. 440+ CLI operations with drop-in skills for Claude Code, Codex & OpenCode — deployments, analytics, session replay, error tracking, OpenTelemetry, email, sandboxes & AI gateway in one self-hosted Rust binary. |

## How to use in this project
- Use this skill when the current task matches its phase/scope.
- Copy relevant checklist items into the task/PR description and check them off with evidence.
- When adopting a reference repo, verify its license, maintenance status, and $0/free-tier compatibility first.
- Record decisions in `docs/` (ADR/spec/update) when this skill drives an architectural choice.

## Source
- Sporteefied README plan + AI-skills-required map (`docs/plan-understanding.md`, `docs/ai-skills-required.md`).
- Repo list snapshot generated from GitHub search on 2026-12-13.