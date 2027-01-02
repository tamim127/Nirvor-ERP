# Security Audit Report — Slice 2 (Read-Only Assessment)

**Date:** 2027-01-02  
**Scope:** Read-only security audit of core API runtime, request controls, database migrations, and web session handling.  
**Files Audited:**
- [`apps/api/src/app.ts`](file:///c:/Project/Nirvor%20ERP%20Project/apps/api/src/app.ts)
- [`apps/api/src/controls.ts`](file:///c:/Project/Nirvor%20ERP%20Project/apps/api/src/controls.ts)
- [`apps/api/src/main.ts`](file:///c:/Project/Nirvor%20ERP%20Project/apps/api/src/main.ts)
- [`packages/database/migrations/0004_phase2_rls_remediation_and_rbac.sql`](file:///c:/Project/Nirvor%20ERP%20Project/packages/database/migrations/0004_phase2_rls_remediation_and_rbac.sql)
- [`packages/database/migrations/0005_core_erp_sales_inventory_crm.sql`](file:///c:/Project/Nirvor%20ERP%20Project/packages/database/migrations/0005_core_erp_sales_inventory_crm.sql)
- [`apps/web/app/lib/auth-session.ts`](file:///c:/Project/Nirvor%20ERP%20Project/apps/web/app/lib/auth-session.ts)
- Cross-referenced contracts: [`packages/contracts/src/index.ts`](file:///c:/Project/Nirvor%20ERP%20Project/packages/contracts/src/index.ts), [`packages/contracts/src/money.ts`](file:///c:/Project/Nirvor%20ERP%20Project/packages/contracts/src/money.ts)

> **Source Code Integrity:** No source files, migrations, or configuration files were modified during this audit.

---

## 1. Verified Strengths

| Area | Control Verified | Evidence |
| --- | --- | --- |
| **Multi-Tenant DB Isolation (RLS)** | All 11 tenant-scoped tables introduced in `0004` and `0005` enforce `ENABLE ROW LEVEL SECURITY` and `FORCE ROW LEVEL SECURITY` with default-deny `tenant_scope` policy (`USING` & `WITH CHECK` on `tenant_id = app.current_tenant_id()`). | `0004` L142–L169, `0005` L149–L174 |
| **Cross-Tenant Referential Integrity** | Composite primary keys `(tenant_id, id)` and composite foreign keys `(tenant_id, ...)` with `ON DELETE RESTRICT` prevent cross-tenant joins/orphans at the database engine level. | `0004` L48–L104, `0005` L18–L110 |
| **Least-Privilege Grants** | `REVOKE ALL ... FROM PUBLIC` on all new tables and trigger functions. Runtime roles (`nirvor_runtime`, `nirvor_test_runtime`) receive minimal DML only—no `ALL`, and `SELECT, INSERT` only on append-only tables (`security_audit_events`, `inventory_stock_ledger`). `EXECUTE` on `app.current_tenant_id()` is explicitly scoped to runtime roles. | `0004` L171–L196, `0005` L176–L201 |
| **Append-Only Immutability Triggers** | Database triggers `security_audit_events_append_only` and `inventory_stock_ledger_append_only` block `UPDATE` and `DELETE` with `SET search_path = pg_catalog`. | `0004` L112–L140, `0005` L118–L146 |
| **PII Minimization Boundary** | `app.crm_leads` stores opaque `contact_ref` only rather than raw customer PII. | `0005` L12–L25 |
| **Deny-by-Default Global Guard** | `AuthenticationGuard` fails closed: unauthenticated requests return `401`; missing `AuthPort` returns `401`; any route lacking `@PublicEndpoint()`, `sessionOnlyKey`, `scopedSessionKey`, or `@RequirePermission(...)` returns `403`. Tenant/branch IDs are UUID-validated and verified against session membership and `resolveContext(...)`. | `app.ts` L128–L189 |
| **HTTP Hardening & Safe Errors** | `helmet()`, `x-powered-by` disabled, `trust proxy` disabled, JSON parser `limit: '16kb'` with `strict: true`, explicit server timeouts (`headersTimeout: 10s`, `requestTimeout: 15s`, `keepAliveTimeout: 5s`, `maxRequestsPerSocket: 1000`), `Cache-Control: no-store`, server-generated `X-Request-ID`, and `SafeErrorFilter` mapping errors without leaking stack traces or internals. | `app.ts` L191–L209, L410–L423; `controls.ts` L44–L67 |
| **Cookie Security Flags** | Backend session cookie sets `HttpOnly; SameSite=Strict`, `Path=/`, and adds `; Secure` when `NODE_ENV === 'production'`. | `app.ts` L119–L126 |
| **Strict Boundary Validation** | All request/response contracts use Zod `.strict()` schemas (rejecting unexpected properties), bounded arrays/strings, UUID validation, non-zero `deltaQuantity`, and `sessionTokenSchema` regex enforcement. | `contracts/src/index.ts` L3–L209 |
| **Exact `BigInt` Minor-Unit Math** | `calculateLineTotalMinor`, `calculateTaxMinorBasisPoints`, and `calculateSalesOrderTotals` use `BigInt` intermediate arithmetic with half-up basis-points rounding and `Number.MAX_SAFE_INTEGER` overflow guards. DB `CHECK` constraints enforce `discount_minor <= subtotal_minor`, `total_minor = subtotal_minor - discount_minor + tax_minor`, and `line_total_minor = quantity::bigint * unit_price_minor`. | `contracts/src/money.ts` L1–L109, `0005` L49–L71 |
| **Database-Level Idempotency** | `UNIQUE (tenant_id, command_id)` enforced on `app.sales_orders` and `app.inventory_stock_ledger`. | `0005` L47, L106 |
| **Bounded Request Controls** | `WindowLimiter` caps map size at `maxKeys = 10000` (preventing unbounded memory exhaustion), limits concurrent in-flight requests (`503 OVERLOADED`), enforces request timeout (`504 REQUEST_TIMEOUT`), and emits safe structured request logs without PII, bodies, or tokens. | `controls.ts` L22–L91 |

---

## 2. Severity-Ranked Findings

### Critical

| ID | Finding | Location | Risk & Impact |
| --- | --- | --- | --- |
| **C-01** | **Client-side demo-only session storage in `localStorage`** | [`apps/web/app/lib/auth-session.ts`](file:///c:/Project/Nirvor%20ERP%20Project/apps/web/app/lib/auth-session.ts#L14-L86) | Persists `NirvorUserSession` (including `role: 'System Admin'`, `organizationName`, `branchName`, `planName`, and `selectedModules`) in `window.localStorage` (`nirvor.auth.session.v1`) and merges missing fields with `DEFAULT_DEMO_SESSION`. Any user or XSS payload can tamper with client-side role/tenant/entitlement state. Must **never** be treated as authorization and must be replaced with server-backed `HttpOnly` cookie sessions (`/auth/login`, `/auth/session`, `/auth/logout`) before any non-demo deployment. |

### High

| ID | Finding | Location | Risk & Impact |
| --- | --- | --- | --- |
| **H-01** | **Incomplete production runtime wiring (`resolvePermissions`, domain ports, port config)** | [`apps/api/src/main.ts`](file:///c:/Project/Nirvor%20ERP%20Project/apps/api/src/main.ts#L19-L36) | `auth` omits `resolvePermissions`, so every `@RequirePermission(...)` route (`POST /v1/crm/leads/transition`, `POST /v1/sales/orders`, `POST /v1/inventory/adjust`) fails closed with `403`. `createApp(...)` also omits `crmLeadTransition`, `salesOrderCreate`, and `inventoryAdjust` port implementations (returning `503`). Additionally, verify reverse-proxy port wiring against `API_PORT` (default `4000`) and `API_HOST` (default `127.0.0.1`), and guarantee `NODE_ENV=production` in deployed environments so `; Secure` is always set on cookies. |
| **H-02** | **Client-supplied `unitPriceMinor` accepted in Sales Order schema** | [`packages/contracts/src/index.ts`](file:///c:/Project/Nirvor%20ERP%20Project/packages/contracts/src/index.ts#L168-L185), [`apps/api/src/app.ts`](file:///c:/Project/Nirvor%20ERP%20Project/apps/api/src/app.ts#L334-L348) | Per `AGENTS.md`, client-supplied prices must never be trusted. While `salesOrderLineRequestSchema` validates integer shape, the future `SalesOrderCreatePort` implementation must resolve authoritative unit prices from server-side catalog/pricebook records (or reject mismatches strictly) rather than persisting client-provided prices. |
| **H-03** | **In-memory `WindowLimiter` is single-instance and lacks auth brute-force isolation** | [`apps/api/src/controls.ts`](file:///c:/Project/Nirvor%20ERP%20Project/apps/api/src/controls.ts#L22-L73) | Rate limits are stored in a per-process `Map` keyed only by `request.socket.remoteAddress ?? 'unknown'`. With `trust proxy: false` behind a reverse proxy/load balancer, all clients behind the proxy share a single bucket (availability risk) or bypass limits across replicas. `POST /auth/login` also shares the global rate limit (`120 / 60s`) rather than a stricter IP + normalized-account brute-force limit. |

### Medium

| ID | Finding | Location | Risk & Impact |
| --- | --- | --- | --- |
| **M-01** | **Missing explicit CSRF defense-in-depth on cookie-authenticated endpoints** | [`apps/api/src/app.ts`](file:///c:/Project/Nirvor%20ERP%20Project/apps/api/src/app.ts#L119-L126), L248–L270 | `SameSite=Strict` protects modern browsers against cross-site request forgery for authenticated mutations, but there is no `Origin`/`Referer` allowlist verification or CSRF token check on `POST /auth/login` (login CSRF), `POST /auth/logout`, or `/v1/**` mutations. |
| **M-02** | **Append-only triggers do not cover `TRUNCATE`** | [`0004`](file:///c:/Project/Nirvor%20ERP%20Project/packages/database/migrations/0004_phase2_rls_remediation_and_rbac.sql#L123-L140), [`0005`](file:///c:/Project/Nirvor%20ERP%20Project/packages/database/migrations/0005_core_erp_sales_inventory_crm.sql#L129-L146) | Runtime roles lack `TRUNCATE` privileges (mitigated by least privilege), but adding `BEFORE TRUNCATE` statement-level triggers on `app.security_audit_events` and `app.inventory_stock_ledger` adds defense-in-depth against accidental owner/DBA truncation. |
| **M-03** | **`SafeErrorFilter` omits explicit `409`, `429`, and `504` status mappings** | [`apps/api/src/app.ts`](file:///c:/Project/Nirvor%20ERP%20Project/apps/api/src/app.ts#L196-L208) | Only `400, 401, 403, 404, 413, 503` are mapped. Any `HttpException` thrown inside controllers/services with `409` (optimistic concurrency conflict), `429`, or `504` falls back to `500 INTERNAL_ERROR`. |
| **M-04** | **Missing DB `CHECK` constraints for `state`/`status` allowlists** | [`0005`](file:///c:/Project/Nirvor%20ERP%20Project/packages/database/migrations/0005_core_erp_sales_inventory_crm.sql#L17-L44) | `crm_leads.state` and `sales_orders.status` only enforce non-empty text, whereas contracts constrain `LEAD_STATES` to `('new', 'qualified', 'disqualified', 'converted')`. Add DB `CHECK` constraints once state machines are finalized to prevent invalid state drift. |
| **M-05** | **Idempotency records lack canonical payload hash** | [`0005`](file:///c:/Project/Nirvor%20ERP%20Project/packages/database/migrations/0005_core_erp_sales_inventory_crm.sql#L47), L106 | `UNIQUE (tenant_id, command_id)` prevents duplicate creation, but without storing a `request_hash`, the API cannot distinguish a safe identical retry from a conflicting reuse of the same `command_id` with different amounts/lines (`409` vs `200`). |
| **M-06** | **Hand-rolled cookie parsing does not reject duplicate cookie names** | [`apps/api/src/app.ts`](file:///c:/Project/Nirvor%20ERP%20Project/apps/api/src/app.ts#L109-L117) | `sessionCookie()` returns the first `nirvor_session` entry. `sessionTokenSchema` restricts allowed characters, reducing injection risk, but rejecting duplicate `nirvor_session` cookies prevents cookie-tossing ambiguity. |

### Low

| ID | Finding | Location | Risk & Impact |
| --- | --- | --- | --- |
| **L-01** | **Session cookie lacks `__Host-` prefix in production** | [`apps/api/src/app.ts`](file:///c:/Project/Nirvor%20ERP%20Project/apps/api/src/app.ts#L122-L125) | Using `__Host-nirvor_session` in production (`Path=/; Secure; HttpOnly; SameSite=Strict`, no `Domain`) prevents subdomain cookie tossing. |
| **L-02** | **Unverified TLS assumption when `API_HOST=0.0.0.0`** | [`packages/contracts/src/index.ts`](file:///c:/Project/Nirvor%20ERP%20Project/packages/contracts/src/index.ts#L36) | Containerized deployments binding `0.0.0.0` must terminate TLS upstream so `; Secure` cookies are sent only over HTTPS. |
| **L-03** | **RBAC/scope revocation lacks `revoked_by_user_id` column** | [`0004`](file:///c:/Project/Nirvor%20ERP%20Project/packages/database/migrations/0004_phase2_rls_remediation_and_rbac.sql#L56-L85) | `membership_roles` and `branch_access_scopes` track `assigned_by_user_id`/`granted_by_user_id` and `revoked_at`, but not `revoked_by_user_id` (minor auditability gap; `security_audit_events` remains the primary trail). |

---

## 3. Remediation Backlog (Tied to Phase 2–8 Exit Gates)

| Gate | Item IDs | Concrete Action | Verification Criteria |
| --- | --- | --- | --- |
| **Phase 2 Exit (Auth, RBAC & RLS)** | **H-01** (auth), **M-06**, **L-03** | Wire `resolvePermissions` into `apps/api/src/main.ts` `AuthPort`; reject duplicate `nirvor_session` cookies in `sessionCookie()`; consider adding `revoked_by_user_id` in a forward migration. | Integration test proves real entrypoint allows authorized permission and denies missing permission (`403`) under RLS. |
| **Phase 3 Exit (Web Session Integration)** | **C-01**, **M-01**, **L-01** | Replace `localStorage` session persistence in `apps/web/app/lib/auth-session.ts` with server-backed `/auth/login`, `/auth/session`, `/auth/logout` calls using `credentials: 'include'`. Add `Origin`/`Referer` allowlist validation and/or CSRF token on cookie-auth mutations. Adopt `__Host-nirvor_session` in production. | Zero auth/role/tenant data stored in `localStorage`; negative tests prove tampered client state cannot escalate roles or switch tenants; cross-origin `POST` rejected. |
| **Phase 4 Exit (Platform Hardening)** | **H-03**, **M-03**, **L-02** | Add dedicated stricter brute-force rate limiter for `POST /auth/login` (keyed by client IP + normalized email hash). Add `409`, `429`, `504` mappings to `SafeErrorFilter`. Document reverse-proxy TLS termination and `trust proxy` allowlist (ADR) before multi-instance rollout. | Negative tests verify `429` after login threshold, `409` JSON error shape on revision conflict, and no internal error leak. |
| **Phase 5 Exit (Core ERP Modules)** | **H-01** (ports), **H-02**, **M-04**, **M-05** | Wire `crmLeadTransition`, `salesOrderCreate`, and `inventoryAdjust` ports in `main.ts` backed by PostgreSQL RLS transactions. Enforce server-side catalog pricing in `SalesOrderCreatePort` (never trust client `unitPriceMinor`). Add `state`/`status` `CHECK` constraints and canonical `request_hash` column for idempotency conflict detection (`409` on payload mismatch). | Integration tests confirm cross-tenant isolation, authoritative pricing rejection on mismatch, identical-replay `200`, and conflicting-`command_id` `409`. |
| **Phase 6 Exit (Audit & Integrity)** | **M-02** | Add `BEFORE TRUNCATE` statement-level triggers to `app.security_audit_events` and `app.inventory_stock_ledger` in a forward migration (preserving `0001`–`0005` checksums). | Migration test verifies `UPDATE`, `DELETE`, and `TRUNCATE` all fail even for privileged roles; audit event recorded on allow/deny decisions. |
| **Phase 7 Exit (Scale & Distributed Topology)** | **H-03** (distributed) | Move rate limiting to a shared store (e.g., Redis) keyed by validated proxy IP / authenticated tenant+user ID once multi-instance deployment is approved by ADR. | Load/negative test across >=2 API instances confirms shared rate limit enforcement and graceful degradation behavior. |
| **Phase 8 Exit (Production Readiness)** | **All Critical & High** | Run full `scripts/check-boundaries.mjs`, `scripts/check-secrets.mjs`, SAST/dependency audit, RLS/RBAC negative test suite, backup/restore drill, and confirm `NODE_ENV=production` + TLS termination + `__Host-` cookie flags in staging. | Zero open Critical/High findings; signed security readiness review against production staging environment. |
