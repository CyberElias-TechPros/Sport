# Sporteefied — Phase 0 (Discovery & Verification)

> Status: **User approved proceeding to P1; source-rights and open-decision gates remain outstanding**
> Date: 2026-12-13  
> Branch: `arena/827748f3-sport`  
> Constraint: $0 production path, no paid required services/APIs, no secrets in clients, no coding before Phase 0 gates pass.

## Goal

Remove uncertainty before committing to architecture and implementation. No critical decision should depend on an unverified API/licence/assumption/deployment constraint.

## Artifacts

| Artifact | Purpose | README task |
|---|---|---|
| [`prd.md`](./prd.md) | Product requirements, scope, roles, journeys, acceptance criteria, open decisions | P0-01, P0-02 |
| [`source-rights-register.md`](./source-rights-register.md) | Provider/source evaluation matrix + rights/licence register + content rules | P0-03, P0-05, P0-06 |
| [`sports-coverage-matrix.md`](./sports-coverage-matrix.md) | Per-sport capability plan (taxonomy vs live-data reality) | P0-04 |
| [`db-api-spec.md`](./db-api-spec.md) | Database entities/relationships/mapping strategy + API contracts | P0-07 |
| [`ui-ux-spec.md`](./ui-ux-spec.md) | Web + Android screen map, flows, components, states | P0-08 |
| [`ui-screens-and-stitch-prompt.md`](./ui-screens-and-stitch-prompt.md) | Expanded web/Android screen inventory with design explanations and a copy-ready Google Stitch prompt | P0-08 |
| [`security-moderation-baseline.md`](./security-moderation-baseline.md) | Security/privacy/threat model + moderation workflow/UGC gate | P0-09 |
| [`deployment-workflow-decision.md`](./deployment-workflow-decision.md) | $0 deployment/workflow decision record (proposed default) | P0-10 |
| [`backlog.md`](./backlog.md) | Implementation-ready backlog (P0–P8, 0/106 mapped) with deps/acceptance/evidence | All phases |

## Execution defaults used (per "go")

- Scope: **Phase 0 docs only** (no app code/scaffolding).
- Location: in-repo (`docs/phase-0/`).
- $0 constraint: no paid APIs/hosting/services for production path; items that cannot be legally/operationally $0 are flagged.
- Open decisions: kept unresolved (listed, not assumed).
- Connected apps: no Notion/Google Docs/Drive sync performed; everything saved in repo.

## Exit gate (Phase 0)

The user approved a P1 go-ahead with undecided items left open; this is not a blanket sign-off of every P0 gate. In particular, no external provider may be enabled before rights verification. Phase 0 is complete only when:
- [ ] PRD reviewed/approved by user.
- [ ] Open decisions resolved or explicitly deferred with owners.
- [ ] Provider/source rights verified at source (not just README findings).
- [ ] DB/API spec approved.
- [ ] UI/UX spec approved.
- [ ] Security/moderation baseline approved.
- [ ] $0 deployment workflow confirmed (Supabase/Vercel/GitHub Actions/FCM/EAS or alternatives).
- [ ] Backlog accepted as execution baseline.

## Next (after Phase 0 approval)

Start **P1 Engineering foundation** on the confirmed $0 stack: monorepo + TypeScript + lint/tests + DB migrations + auth + RBAC + API foundation + CI/dev-staging deploy.
