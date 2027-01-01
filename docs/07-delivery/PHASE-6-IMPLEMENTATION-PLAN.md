# Phase 6 Advanced Modules Plan

Status: first Phase 6 increment authorized on 2026-11-27. The approved first increment is
Projects and Tasks. Manufacturing, supply chain, workflow automation and advanced reporting are
not approved by this document and require separate scheduling and domain specifications.

## First implemented slice: task lifecycle and dependencies

Target users are operations managers and employees who need explainable task progress and safe
dependency completion. The `@nirvor/projects` bounded context owns pure task-lifecycle decisions.
It performs no I/O and accepts no browser-supplied tenant or permission claims.

The actual lifecycle transition graph and reason-code catalogs are versioned policy inputs. Test
fixtures demonstrate behavior but are not production policy.

## Workflow and invariants

1. An authorized application service loads the task and every declared dependency inside the
   trusted tenant boundary.
2. A command supplies an expected revision and deterministic timestamp.
3. The domain validates policy, task metadata, exact dependency evidence and transition legality.
4. Completion is denied unless every declared dependency is present and completed.
5. Blocking and cancellation accept only configured reason codes.
6. A successful transition increments revision once and emits a versioned audit-ready event.

Task dependencies cannot contain duplicates or self-references and are bounded to 100 direct
dependencies. Cross-project dependency policy and full graph-cycle detection remain later work.

## Permissions and exceptions

Permissions are separate capabilities: project create/read, task create/transition and dependency
management. Role labels do not grant these capabilities automatically. Stale revisions, duplicate
commands, illegal transitions, incomplete dependencies and malformed snapshots fail closed.

## Acceptance criteria for this slice

- Missing or malformed lifecycle policy denies the command.
- Missing or incomplete dependency evidence blocks completion.
- Illegal, stale and duplicate commands produce explicit denial reasons.
- Blocking and cancellation use configured reason codes, not free text.
- Self-dependencies and inconsistent terminal metadata are rejected.
- Successful transitions emit deterministic versioned events without personal data.

## Out of scope and decisions required

- Project portfolio lifecycle, milestones, assignment and branch visibility.
- Cross-project dependencies, graph-wide cycle detection and critical-path scheduling.
- Budgets, billing, timesheets, files, comments, notifications and calendar integration.
- Database/API/UI implementation, reports, migration and reconciliation evidence.
- Retention, export, support access and operational audit policy.

This increment cannot exit until tenant-isolated persistence, authorization, entitlement checks,
atomic idempotency, usable responsive journeys, migration tests and reconciliation evidence exist.
