# ADR-0007: Phase 6 Projects domain boundary

- Status: Proposed
- Date: 2026-11-27
- Owners: Product owner and engineering
- Related decisions: D-011, D-021, D-022, D-027 and D-028

## Context

Projects and Tasks is the approved first advanced-module increment. Task completion must respect
dependencies and concurrent updates, while tenant persistence, retention and audit durability are
not yet approved or verified.

## Options considered

### Pure Projects bounded-context package

Keep task lifecycle, dependency evidence and events independent of transport and persistence.
Adapters provide trusted context after authorization.

### Implement task behavior directly in API/database handlers

This initially uses fewer boundaries but mixes lifecycle policy, authorization, persistence and
concurrency. It makes dependency and retry behavior harder to test deterministically.

## Proposed decision

Create `@nirvor/projects` as a pure modular-monolith boundary. It validates exact direct-dependency
evidence, expected revisions and policy-driven transitions, then emits a versioned event. The
future application adapter must load all records under server-resolved tenant scope and persist
revision, idempotency and audit records atomically.

## Consequences

- Task completion cannot silently ignore a declared direct dependency.
- Lifecycle and reason catalogs remain explicit and versioned.
- Pure decisions are deterministic and contain no personal data.
- Durable execution, authorization, full dependency graphs and end-to-end UX remain later work.

## Proof plan

Unit tests cover legal completion, missing dependency evidence, incomplete dependencies, malformed
policy, stale revisions, duplicate commands, reason codes, self-dependencies and terminal metadata.
Later tests must cover tenant isolation, cross-project policy, cycle detection, concurrent updates,
transaction rollback, audit durability, migrations, reconciliation and responsive user journeys.
