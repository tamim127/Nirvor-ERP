# Nirvor ERP — Production Deployment Checklist

**Status:** Pre-production (NOT approved for production rollout)  
**Scope:** API (`@nirvor/api`), Web (`@nirvor/web`), PostgreSQL (`postgres:18.7-bookworm`), and workspace packages  
**Runtime Baseline:** Node.js `24.22.2` (`.node-version`, `engines: >=24.22.2 <25`), npm `11.6.1`  
**Last Audited:** 2027-01-02

> [!CAUTION]
> **Production Readiness Verdict: NO-GO.**  
> GitHub Actions CI (`main`, run `53278761429`, commit `e2426cc`, `2m48s`) is **VERIFIED GREEN** across formatting, Biome lint, TypeScript typecheck (9 workspaces), boundary checks (151 files), secret checks, dependency audit, full production build (`build:server` + 106/106 Next.js static pages), 88/88 unit tests, 2/2 contract tests, 22/22 live PostgreSQL migration (`0001`–`0008`), RLS isolation, and API HTTP integration tests, and 18/18 Playwright E2E tests (Desktop + Mobile + WCAG 2.2 AA axe-core).  
> However, production rollout remains **NO-GO** until these remaining blockers are closed with evidence: staging container builds (`Dockerfile.api`, `Dockerfile.web`, `compose.prod.yaml`) & deployed health probes; production HTTPS/TLS reverse proxy, real `DATABASE_URL`, `ALLOWED_ORIGINS`, and `NODE_ENV=production`; complete removal of demo `localStorage` fallback (`C-01`) in production builds; Redis-backed distributed rate limiter for multi-instance topology (`H-03`); and automated backup/restore drill & monitoring/alerting.

---

## 1. Pre-Release Quality & Security Gates

Every release candidate must run and pass the repository's actual verification scripts from a clean locked install (`npm ci`) with evidence archived in CI.

**Latest Verified CI Run:** GitHub Actions CI on `main`, run `53278761429`, commit `e2426cc`, duration `2m48s` — **PASS**.

| Gate | Command | What It Verifies | Status (CI Run `53278761429` / `e2426cc`) |
| --- | --- | --- | --- |
| Formatting, lint, typecheck, boundaries, secrets | `npm run check` | Runs `format:check` (Prettier), `lint` (Biome), `typecheck` (all 9 workspaces), `test:boundaries` (`scripts/check-boundaries.mjs`), and `security:secrets` (`scripts/check-secrets.mjs`) | **PASS** (Biome 0 errors, all 9 workspaces, 151 boundary-checked files, secret checks) |
| Dependency vulnerability audit | `npm run security:dependencies` | Runs `npm audit --audit-level=moderate` | **PASS** |
| Full build | `npm run build` | Builds `@nirvor/contracts`, `@nirvor/crm`, `@nirvor/database`, `@nirvor/modules`, `@nirvor/projects`, `@nirvor/saas`, `@nirvor/ui`, `@nirvor/api`, and `@nirvor/web` | **PASS** (`build:server` + 106/106 Next.js static pages) |
| Unit tests | `npm run test:unit` | Runs unit test suite (`node scripts/test.mjs unit`) | **PASS** (88/88) |
| Contract tests | `npm run test:contracts` | Runs API/schema contract tests (`node scripts/test.mjs contract`) | **PASS** (2/2) |
| Integration, migration & RLS isolation tests | `npm run test:integration` | Runs PostgreSQL-backed integration tests (`node --env-file-if-exists=.env.local scripts/test.mjs integration`) | **PASS** (22/22 — live PostgreSQL migrations `0001`–`0008`, RLS isolation, and API HTTP integration) |
| End-to-end browser tests | `npm run test:e2e` | Runs Playwright desktop and mobile checks (with `@axe-core/playwright`) | **PASS** (18/18 — Desktop + Mobile + WCAG 2.2 AA axe-core) |

Additional pre-release controls:
- Confirm `npm ci` was executed against an unmodified `package-lock.json`.
- Confirm release artifact is built from the exact reviewed commit SHA on `main`.
- Confirm no `.env*` files containing real credentials are committed or bundled into artifacts.
- Confirm release notes, change owner, and rollback operator are assigned.

---

## 2. Database Migration Rollout Sequence (`0001`–`0008`)

Migrations are applied via the versioned runner [`packages/database/src/migrate.ts`](../../packages/database/src/migrate.ts) (`npm run db:migrate`), which:
- Acquires PostgreSQL advisory lock `61523891` to prevent concurrent migration runners.
- Records applied migration names and SHA-256 checksums in `migration_meta.history`.
- Enforces strict prefix ordering and rejects modified checksums.
- Executes each migration inside a single transaction with `SET LOCAL lock_timeout = '3s'`.

### 2.1 Pre-Migration Backup & Snapshot (Mandatory)

- [ ] Take an automated, encrypted PostgreSQL backup/snapshot immediately before migrating staging or production.
- [ ] Verify backup completion, checksum/integrity, and retention metadata.
- [ ] Confirm PITR (point-in-time recovery) is active for the target database instance.
- [ ] Confirm a recent restore drill into an isolated environment succeeded (a backup job alone does not prove recoverability). See [`BACKUP-AND-DISASTER-RECOVERY.md`](./BACKUP-AND-DISASTER-RECOVERY.md).
- [ ] Confirm target least-privilege roles exist (`nirvor_migrator`, `nirvor_runtime`, and in non-prod `nirvor_test_migrator`, `nirvor_test_runtime`) with `NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS`.

### 2.2 Rollout Sequence

| Order | Migration File | Repo Status | Key Rollout Notes |
| --- | --- | --- | --- |
| 1 | `0001_foundation.sql` | Present in `packages/database/migrations/` | Foundation schemas and baseline tables |
| 2 | `0002_database_defaults.sql` | Present in `packages/database/migrations/` | Database defaults and baseline hardening |
| 3 | `0003_identity_tenant_access.sql` | Present in `packages/database/migrations/` | Identity, tenants, users, memberships, branches |
| 4 | `0004_phase2_rls_remediation_and_rbac.sql` | Present (see [`ROLLOUT-0004.md`](../../packages/database/migrations/ROLLOUT-0004.md)) | Additive RBAC tables, `branch_access_scopes`, append-only `security_audit_events`, forced RLS, explicit `EXECUTE` grant on `app.current_tenant_id()` |
| 5 | `0005_core_erp_sales_inventory_crm.sql` | Present (see [`ROLLOUT-0005.md`](../../packages/database/migrations/ROLLOUT-0005.md)) | Core ERP tables (CRM, Sales, Inventory) — verified in live PostgreSQL CI run `53278761429` (`e2426cc`) |
| 6 | `0006_security_hardening_triggers_and_status.sql` | Present (see [`ROLLOUT-0006.md`](../../packages/database/migrations/ROLLOUT-0006.md)) | Security hardening triggers and status guards — verified in live PostgreSQL CI run `53278761429` (`e2426cc`) |
| 7–8 | `0007`–`0008` | Verified in CI run `53278761429` (`e2426cc`) | Included in 22/22 live PostgreSQL migration (`0001`–`0008`), RLS isolation, and API HTTP integration test suite |

Execution order:
1. Verify `migration_meta.history` contains previously applied migrations with unmodified checksums.
2. Run `npm run db:migrate` using the migration-scoped credential (`MIGRATION_DATABASE_URL` / `nirvor_migrator`), never the runtime credential.
3. Run post-migration RLS and grant verification checks (Section 2.3).
4. Deploy application version compatible with the new schema (expand/contract pattern).
5. Run any idempotent, tenant-scoped backfill/seed job only after application compatibility is verified.

### 2.3 RLS & Audit Verification Checks

Run against the target database after applying migrations (see [`ROLLOUT-0004.md`](../../packages/database/migrations/ROLLOUT-0004.md) for full SQL):
- Confirm `relrowsecurity = true` (`ENABLE ROW LEVEL SECURITY`) and `relforcerowsecurity = true` (`FORCE ROW LEVEL SECURITY`) on all tenant-scoped tables under schema `app`.
- Confirm `tenant_scope` policies exist on every tenant-scoped table (`pg_policies`).
- Confirm `app.current_tenant_id()` has default-deny behavior (no `PUBLIC` execute grant) and explicit `EXECUTE` granted only to runtime roles.
- Confirm `app.security_audit_events` has the enabled `security_audit_events_append_only` trigger rejecting `UPDATE` and `DELETE`.
- Confirm runtime roles (`nirvor_runtime`) do **not** have `UPDATE`, `DELETE`, or `TRUNCATE` privileges on `app.security_audit_events`.
- Confirm querying tenant-scoped tables without `SET LOCAL app.tenant_id` returns `0` rows (default-deny).

### 2.4 Audit-Preserving Rollback Rules

- **Never** drop `app.security_audit_events` or destroy audit/ledger history during an automated or emergency rollback.
- **Preferred rollback:** Roll back the application release first so it stops using newly added tables/columns while leaving additive schema, RLS policies, and audit rows intact.
- **Immediate access containment (if required):** Revoke DML grants from `nirvor_runtime` (e.g., `REVOKE SELECT, INSERT, UPDATE` on RBAC tables; `REVOKE SELECT, INSERT` on `app.security_audit_events`) without dropping data.
- **Schema retirement:** Any removal of deprecated tables requires written approval, a verified archival export of audit data with checksums, and a separate forward migration.

---

## 3. Runtime Security Checklist

Verified against [`apps/api/src/app.ts`](../../apps/api/src/app.ts), [`apps/api/src/controls.ts`](../../apps/api/src/controls.ts), and [`apps/api/src/main.ts`](../../apps/api/src/main.ts):

- [ ] **Non-root containers:** `Dockerfile.api`, `Dockerfile.web`, `.dockerignore`, and `compose.prod.yaml` are created with non-root `USER node`, `security_opt: ["no-new-privileges:true"]`, `cap_drop: ["ALL"]`, `read_only: true` + `tmpfs: ["/tmp"]` on `api`, and internal-only networking for `postgres`. *(OPEN: staging container builds for `Dockerfile.api`, `Dockerfile.web`, and `compose.prod.yaml` have not yet been executed, vulnerability-scanned, digest-pinned, or deployed with live health probes.)*
- [ ] **HTTPS / HSTS & production runtime env:** Terminate TLS at the ingress/reverse proxy; redirect HTTP to HTTPS; enforce HSTS (`Strict-Transport-Security`). `helmet()` is enabled in `createApp(...)`, and edge proxy must preserve/enforce HSTS policy for the domain. Configure real `DATABASE_URL`, `ALLOWED_ORIGINS`, and `NODE_ENV=production` in deployed environments.
- [ ] **Demo fallback removal (`C-01`):** Complete removal of demo `localStorage` fallback in production builds before go-live.
- [ ] **Session cookies:** Verified in `setSessionCookie()` — sets `nirvor_session=<token>; Max-Age=28800; Path=/; HttpOnly; SameSite=Strict` and appends `; Secure` when `NODE_ENV === 'production'`. Confirm `NODE_ENV=production` is explicitly set in every deployed environment.
- [ ] **Secrets management:** Inject all credentials (`DATABASE_URL`, `MIGRATION_DATABASE_URL`, session/signing keys, provider secrets) from a secrets manager or runtime environment only. Never store secrets in source code, images, logs, tests, or committed env files. Verify `apps/api/src/main.ts` continues to suppress credential values in startup failure logs.
- [ ] **Database least privilege:** Runtime API connects solely as `nirvor_runtime` (no `SUPERUSER`, `BYPASSRLS`, `CREATEDB`, `CREATEROLE`, or schema DDL rights). Migrations run under `nirvor_migrator` in a separate deploy step.
- [ ] **Rate limits & overload protection:** Verified `WindowLimiter` enforces `API_RATE_LIMIT` per `API_RATE_WINDOW_MS` (capped at `10000` keys) returning `429` + `Retry-After`, plus `API_MAX_INFLIGHT` (`503`), `API_REQUEST_TIMEOUT_MS` (`504`), JSON payload cap `16kb` (`strict: true`), and HTTP timeouts (`headersTimeout: 10000`, `requestTimeout: 15000`, `keepAliveTimeout: 5000`, `maxRequestsPerSocket: 1000`).
  - *Gap to resolve before scaling (`H-03`):* `trust proxy` is `false` and `WindowLimiter` is in-memory per process. Behind a load balancer/reverse proxy or in a multi-instance topology, configure explicit trusted proxy hops and replace the in-memory limiter with a Redis-backed distributed rate limiter so clients cannot share a single proxy IP bucket or bypass limits across replicas.
- [ ] **Health & readiness probes:**
  - `GET /health/live` (public, lightweight liveness check, returns `{ "status": "ok" }`, no DB query).
  - `GET /health/ready` (public, runs `SELECT 1` against the PostgreSQL pool, returns `{ "status": "ready" }` or `503 Service Unavailable`).
  - Wire orchestrator liveness to `/health/live` and readiness/traffic routing to `/health/ready`.
- [ ] **Graceful shutdown:** Verified `SIGTERM` and `SIGINT` handlers in `apps/api/src/main.ts` stop the HTTP server and close the PostgreSQL pool with a 10s deadline.
- [ ] **Correlation IDs & safe logging:** Verified server-generated UUID `X-Request-ID`, `Cache-Control: no-store`, `x-powered-by` disabled, and structured JSON request logs (`event`, `requestId`, `method`, `status`, `durationMs`) without sensitive payloads.
- [ ] **Deny-by-default authorization:** Verified `AuthenticationGuard` rejects unauthenticated or unspecified routes (`401`/`403`) unless marked `@PublicEndpoint()`, `@RequirePermission(...)`, or scoped session.
  - *Gap observed in `apps/api/src/main.ts`:* `resolvePermissions` is not yet wired into `auth`, and `crmLeadTransition`, `salesOrderCreate`, and `inventoryAdjust` ports are not yet injected into `createApp(...)`. These endpoints will return `403`/`503` until wired in production bootstrap.

---

## 4. Post-Deploy Smoke Verification & Go/No-Go Sign-Off

### 4.1 Post-Deploy Smoke Verification

Execute immediately after deployment before announcing availability:
- [ ] `GET /health/live` returns `200 OK` with `{"status":"ok"}`.
- [ ] `GET /health/ready` returns `200 OK` with `{"status":"ready"}` (confirms live DB connectivity).
- [ ] Response headers include `X-Request-ID`, `Cache-Control: no-store`, HSTS, and no `X-Powered-By`.
- [ ] Unauthenticated call to a protected route returns `401` with safe JSON error payload and server-generated `requestId`.
- [ ] `POST /auth/login` sets `Set-Cookie` containing `HttpOnly; SameSite=Strict; Secure` (under `NODE_ENV=production`).
- [ ] Cross-tenant / unauthorized workspace switch returns `403` (never leaks tenant existence or data).
- [ ] `POST /auth/logout` revokes the session and clears `nirvor_session` (`Max-Age=0`).
- [ ] Structured logs show expected startup (`api.started`) and request events with zero secret leakage.
- [ ] Error rate, latency, DB pool saturation, and memory stay within SLO thresholds during initial burn-in.

### 4.2 Go / No-Go Sign-Off Table

| Gate / Criterion | Owner | Evidence Required | Current Status |
| --- | --- | --- | --- |
| `npm run check` (`format:check`, `lint`, `typecheck`, `test:boundaries`, `security:secrets`) | Engineering | Passing CI run log | **PASS** (GitHub Actions `main`, run `53278761429`, commit `e2426cc` — Biome 0 errors, 9 workspaces, 151 boundary files, secret checks) |
| `npm run security:dependencies` | Security / DevOps | Zero unmitigated moderate+ findings | **PASS** (CI run `53278761429`, `e2426cc`) |
| `npm run build` | Engineering | Clean artifact build from `main` SHA | **PASS** (CI run `53278761429`, `e2426cc` — `build:server` + 106/106 Next.js static pages) |
| `npm run test:unit` & `npm run test:contracts` | Engineering | Passing test output | **PASS** (CI run `53278761429`, `e2426cc` — 88/88 unit, 2/2 contract) |
| `npm run test:integration` (migrations `0001`–`0008` + RLS isolation + API HTTP) | DB / QA | Passing run against live PostgreSQL 18.7 | **PASS** (CI run `53278761429`, `e2426cc` — 22/22 live PostgreSQL migration, RLS, and API HTTP integration tests) |
| `npm run test:e2e` (desktop + mobile + WCAG 2.2 AA a11y) | QA | Passing Playwright report | **PASS** (CI run `53278761429`, `e2426cc` — 18/18 Desktop + Mobile + WCAG 2.2 AA axe-core) |
| Staging container builds (`Dockerfile.api`, `Dockerfile.web`, `compose.prod.yaml`) & deployed health probes | DevOps / SRE | Non-root images built, scanned, digest-pinned & live probe verification | **OPEN** |
| Production HTTPS/TLS reverse proxy, real `DATABASE_URL`, `ALLOWED_ORIGINS`, `NODE_ENV=production` | DevOps / Security | Staging/prod ingress & env verification evidence | **OPEN** |
| Complete removal of demo `localStorage` fallback (`C-01`) in production builds | Frontend / Security | Verified production build without demo `localStorage` fallback | **OPEN** |
| Redis-backed distributed rate limiter for multi-instance topology (`H-03`) | Backend / DevOps | ADR + multi-instance rate-limit test evidence | **OPEN** |
| Automated backup/restore drill & monitoring/alerting | SRE | Backup ID, restore drill log, active alerts & dashboards | **OPEN** |
| **Final Release Decision** | **Release Manager** | **All open blockers closed** | **NO-GO** |

---

## 5. Audit Summary: `.github/workflows/ci.yml` & `compose.yaml`

### `.github/workflows/ci.yml`
- **Strengths:** Least-privilege `permissions: contents: read`; `concurrency` cancellation on ref updates; job timeout (`25` min); third-party actions pinned to full commit SHAs (`actions/checkout`, `actions/setup-node`, `actions/upload-artifact`); uses `.node-version` and `npm ci`; runs `setup:local`, `db:up`, `check`, `security:dependencies`, `build`, `test`, Playwright Chromium install, and `test:e2e`; uploads Playwright failure artifacts with `7`-day retention.
- **Production Gaps:**
  - No container image build, provenance/SBOM generation, image signing, or registry push.
  - No container/filesystem vulnerability scanning (e.g., Trivy) or SAST/DAST stage beyond `npm audit` and `security:secrets`.
  - No staging/production deployment workflow, environment protection rules, or post-deploy smoke-test job.
  - No migration dry-run against a restored production-like snapshot.

### `compose.yaml` & `compose.prod.yaml`
- **Local/CI (`compose.yaml`):** Scoped strictly to local/CI foundation (`name: nirvor-foundation`); pins `postgres:18.7-bookworm`; requires generated env vars (`:?Run npm run setup:local first`) instead of committed default passwords; binds port to loopback only (`127.0.0.1:55432:5432`); mounts init script read-only (`:ro`); creates least-privilege `NOSUPERUSER`/`NOBYPASSRLS` roles via `scripts/postgres-init.sh`; defines `pg_isready` healthcheck, `mem_limit: 512m`, `cpus: 1.0`, and `stop_grace_period: 20s`.
- **Production (`compose.prod.yaml`):** Defines `postgres` (`postgres:18-alpine`, internal network only, no published host port, named volume `/var/lib/postgresql`, `pg_isready` healthcheck, `no-new-privileges:true`), `api` (`Dockerfile.api`, depends on `postgres` healthy, `NODE_ENV=production`, `API_HOST=0.0.0.0`, `API_PORT=4000`, `read_only: true`, `tmpfs: ["/tmp"]`, `cap_drop: ["ALL"]`, `no-new-privileges:true`, `/health/live` healthcheck), and `web` (`Dockerfile.web`, depends on `api` healthy, `NODE_ENV=production`, `cap_drop: ["ALL"]`, `no-new-privileges:true`, `/status` healthcheck). Every secret/connection string uses required `${VAR:?message}` substitution with zero hardcoded credentials.
- **Remaining Production Gaps:**
  - Container images have not yet been built, scanned (e.g. Trivy), SBOM-attested, or digest-pinned.
  - No TLS termination / reverse proxy configuration or trusted proxy hop config.
  - No backup/PITR automation or managed database configuration.
  - No centralized log shipping, metrics scraping, or OpenTelemetry collector configuration.
