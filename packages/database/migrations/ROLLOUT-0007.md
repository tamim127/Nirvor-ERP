# Migration 0007 Rollout & Rollback Notes

**Migration:** `0007_authoritative_pricing_and_core_modules.sql`  
**Phase:** Database Hardening & Core ERP Module Schema (`H-02`, `L-03`)  
**Owner:** Nirvor ERP Database Team

## Summary of Changes

1. **H-02 (Server-authoritative pricing on `app.inventory_products`):**
   - Adds `unit_price_minor bigint NOT NULL DEFAULT 0` with `inventory_products_unit_price_minor_check` (`unit_price_minor >= 0`).
   - Adds `currency text NOT NULL DEFAULT 'BDT'` with `inventory_products_currency_iso_check` (`currency ~ '^[A-Z]{3}$'`).
   - Enables `createSalesOrderRecord` to validate client-supplied prices strictly against catalog pricing inside the same RLS transaction.

2. **L-03 (Revocation auditability):**
   - Adds nullable `revoked_by_user_id uuid REFERENCES app.users(id) ON DELETE RESTRICT` to `app.membership_roles` and `app.branch_access_scopes`.

3. **Core ERP tenant-scoped module tables:**
   - `app.purchase_orders`: composite `(tenant_id, id)` PK, `UNIQUE (tenant_id, command_id)`, nullable 64-char hex `request_hash`, exact `BIGINT` minor units, status allowlist (`draft`, `approved`, `ordered`, `received`, `cancelled`).
   - `app.journal_entries`: composite `(tenant_id, id)` PK, `UNIQUE (tenant_id, command_id)`, nullable 64-char hex `request_hash`, status allowlist (`draft`, `posted`, `reversed`).
   - `app.journal_lines`: composite `(tenant_id, id)` PK, composite FK to `app.journal_entries(tenant_id, id)`, strictly one-sided `debit_minor` / `credit_minor` `BIGINT` check.
   - `app.employees`: composite `(tenant_id, id)` PK, opaque `contact_ref` PII boundary, `UNIQUE (tenant_id, employee_code)`, status allowlist (`active`, `on_leave`, `terminated`).
   - `app.payroll_runs`: composite `(tenant_id, id)` PK, `UNIQUE (tenant_id, command_id)`, nullable 64-char hex `request_hash`, exact `BIGINT` minor units (`gross_minor`, `deductions_minor`, `net_minor`), status allowlist (`draft`, `approved`, `paid`, `cancelled`).
   - `app.projects`: composite `(tenant_id, id)` PK, `UNIQUE (tenant_id, project_code)`, status allowlist (`planned`, `active`, `on_hold`, `completed`, `cancelled`).
   - `app.project_tasks`: composite `(tenant_id, id)` PK, composite FKs to `app.projects(tenant_id, id)` and `app.employees(tenant_id, id)`, status allowlist (`todo`, `in_progress`, `blocked`, `done`, `cancelled`).
   - All 7 new tables have `ENABLE ROW LEVEL SECURITY`, `FORCE ROW LEVEL SECURITY`, default-deny `tenant_scope` policy (`tenant_id = app.current_tenant_id()`), `REVOKE ALL ... FROM PUBLIC`, and minimal `SELECT, INSERT, UPDATE` grants to existing runtime roles (`nirvor_runtime`, `nirvor_test_runtime`).

## Pre-Deployment Checklist

- [ ] Confirm PostgreSQL backup/snapshot is current before applying to staging or production.
- [ ] Verify migrations `0001`–`0006` are recorded in `migration_meta.history` with unmodified checksums.
- [ ] Ensure no long-running locks exist on `app.inventory_products`, `app.membership_roles`, or `app.branch_access_scopes` (migration runner uses `SET LOCAL lock_timeout = '3s'`).
- [ ] Prepare catalog price backfill plan if existing `app.inventory_products` rows should not remain at `unit_price_minor = 0`.

## Forward Rollout Order

1. Apply database migration `0007_authoritative_pricing_and_core_modules.sql` via `packages/database/src/migrate.ts`.
2. Backfill authoritative `unit_price_minor` and `currency` on existing `app.inventory_products` rows before enabling strict pricing enforcement in production traffic.
3. Run the post-migration verification SQL below.
4. Deploy application code using `createSalesOrderRecord` authoritative pricing, `request_hash` conflict detection, and `transitionCrmLeadRecord`.

## Post-Migration Verification SQL

```sql
-- 1. Confirm RLS is enabled and forced with tenant_scope policy on all 7 new tables.
SELECT c.relname, c.relrowsecurity, c.relforcerowsecurity
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'app'
  AND c.relname IN (
    'purchase_orders',
    'journal_entries',
    'journal_lines',
    'employees',
    'payroll_runs',
    'projects',
    'project_tasks'
  )
ORDER BY c.relname;

-- 2. Confirm H-02 pricing columns exist on app.inventory_products.
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_schema = 'app'
  AND table_name = 'inventory_products'
  AND column_name IN ('unit_price_minor', 'currency')
ORDER BY column_name;

-- 3. Confirm L-03 revoked_by_user_id columns exist on membership_roles and branch_access_scopes.
SELECT table_name, column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = 'app'
  AND table_name IN ('membership_roles', 'branch_access_scopes')
  AND column_name = 'revoked_by_user_id'
ORDER BY table_name;
```

## Rollback Strategy

**Important:** Prefer forward-fix migrations over destructive drops.

1. **Application Rollback (Preferred):** All schema additions are backward-compatible (new columns have safe defaults or are nullable; new tables do not break existing queries). Older application binaries remain compatible with `0007`.
2. **Data Recovery:** Before removing any new table in a non-production recovery drill, verify it contains zero rows and take a backup. Never drop financial, payroll, or journal tables in production without an approved retention/migration plan.

## Known Verification Limitations

- Live PostgreSQL/Docker execution is required to verify RLS enforcement, `ON DELETE RESTRICT` behavior, composite FK rejection of cross-tenant rows, and `CHECK` constraints at runtime.
- Unit tests verify sequential migration numbering, RLS declarations, constraint patterns, minor-unit column types, least-privilege grants, and absence of hardcoded secrets.
