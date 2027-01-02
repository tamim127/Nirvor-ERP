# Migration 0005 Rollout & Rollback Notes

**Migration:** `0005_core_erp_sales_inventory_crm.sql`  
**Phase:** Phase 5 Core ERP (CRM Leads, Sales Orders/Lines, Inventory Products, Append-Only Stock Ledger)  
**Owner:** Nirvor ERP Database Team

## Summary of Changes

1. Creates tenant-scoped Phase 5 ERP tables under schema `app`:
   - `app.crm_leads` (stores opaque `contact_ref` only; no raw PII stored in this table per Phase 5 boundary)
   - `app.sales_orders` (exact `BIGINT` minor units, `CHECK (total_minor = subtotal_minor - discount_minor + tax_minor)`, idempotency via `UNIQUE (tenant_id, command_id)`)
   - `app.sales_order_lines` (exact `BIGINT` minor units, `CHECK (line_total_minor = quantity::bigint * unit_price_minor)`, composite FK `(tenant_id, sales_order_id)`)
   - `app.inventory_products` (tenant-scoped `UNIQUE (tenant_id, sku)` and case-insensitive index `inventory_products_tenant_sku_ci`)
   - `app.inventory_stock_ledger` (append-only stock movement ledger with `CHECK (delta_quantity <> 0)` and idempotency via `UNIQUE (tenant_id, command_id)`)
2. Creates append-only mutation guard function `app.prevent_inventory_stock_ledger_mutation()` and `BEFORE UPDATE OR DELETE` trigger `inventory_stock_ledger_append_only` on `app.inventory_stock_ledger`.
3. Enables and forces PostgreSQL Row-Level Security (`ENABLE ROW LEVEL SECURITY` + `FORCE ROW LEVEL SECURITY`) with `tenant_scope` policies on all five tables.
4. Revokes `ALL` privileges from `PUBLIC` and grants least-privilege access only to existing runtime roles (`nirvor_runtime`, `nirvor_test_runtime`), with `SELECT, INSERT` only on `app.inventory_stock_ledger`.

## Pre-Deployment Checklist

- [ ] Confirm PostgreSQL backup/snapshot is current before applying to staging or production.
- [ ] Verify migrations `0001`–`0004` are already recorded in `migration_meta.history` with unmodified checksums.
- [ ] Confirm which runtime role(s) exist in the target environment (`nirvor_runtime` in production/staging; `nirvor_test_runtime` in local/CI).
- [ ] Ensure no long-running DDL locks exist on `app.tenants`, `app.users`, or `app.branches` (migration runner enforces `SET LOCAL lock_timeout = '3s'`).

## Forward Rollout Order

1. Apply database migration `0005_core_erp_sales_inventory_crm.sql` via the versioned migration runner (`packages/database/src/migrate.ts`).
   - All statements are additive and execute within a single transaction with `SET LOCAL lock_timeout = '3s'`.
   - Existing Phase 1–4 tables and data are not altered or locked for rewriting.
2. Execute the post-migration verification SQL queries below against the target environment.
3. Deploy application code that reads/writes CRM leads, sales orders/lines, inventory products, and stock ledger movements inside explicit tenant-context transactions (`SET LOCAL app.tenant_id = ...`).

## Post-Migration Verification SQL

```sql
-- 1. Confirm all new tables exist with RLS enabled and forced.
SELECT
  c.relname AS table_name,
  c.relrowsecurity AS rls_enabled,
  c.relforcerowsecurity AS rls_forced
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'app'
  AND c.relname IN (
    'crm_leads',
    'sales_orders',
    'sales_order_lines',
    'inventory_products',
    'inventory_stock_ledger'
  )
ORDER BY c.relname;

-- 2. Confirm tenant_scope policy exists on every new table.
SELECT schemaname, tablename, policyname, cmd, qual, with_check
FROM pg_policies
WHERE schemaname = 'app'
  AND tablename IN (
    'crm_leads',
    'sales_orders',
    'sales_order_lines',
    'inventory_products',
    'inventory_stock_ledger'
  )
ORDER BY tablename;

-- 3. Confirm monetary columns use exact BIGINT minor units (no float/double/real).
SELECT table_name, column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'app'
  AND table_name IN ('sales_orders', 'sales_order_lines')
  AND column_name LIKE '%_minor'
ORDER BY table_name, column_name;

-- 4. Confirm append-only trigger exists on app.inventory_stock_ledger.
SELECT t.tgname, t.tgenabled
FROM pg_trigger t
JOIN pg_class c ON c.oid = t.tgrelid
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'app'
  AND c.relname = 'inventory_stock_ledger'
  AND t.tgname = 'inventory_stock_ledger_append_only';

-- 5. Confirm runtime roles do NOT have UPDATE/DELETE/TRUNCATE on app.inventory_stock_ledger.
SELECT grantee, privilege_type
FROM information_schema.role_table_grants
WHERE table_schema = 'app'
  AND table_name = 'inventory_stock_ledger'
ORDER BY grantee, privilege_type;

-- 6. Verify default-deny behavior without tenant context (expect 0 rows).
BEGIN;
SELECT count(*) FROM app.crm_leads;
SELECT count(*) FROM app.sales_orders;
SELECT count(*) FROM app.inventory_stock_ledger;
ROLLBACK;
```

## Rollback Strategy

**Important:** Never silently drop `app.inventory_stock_ledger`, `app.sales_orders`, or `app.sales_order_lines` or destroy business/inventory history during a rollback.

1. **Application Rollback (Preferred):**
   - Because `0005` is strictly additive, roll back the application release first so it stops writing to the new tables.
   - Leave all tables, RLS policies, constraints, triggers, and ledger rows intact.

2. **Access Revocation (If Needed Immediately):**
   - Revoke DML grants from the runtime role while preserving all data:
     ```sql
     REVOKE SELECT, INSERT, UPDATE ON app.crm_leads, app.sales_orders, app.sales_order_lines,
       app.inventory_products FROM nirvor_runtime;
     REVOKE SELECT, INSERT ON app.inventory_stock_ledger FROM nirvor_runtime;
     ```

3. **Archive Before Any Schema Removal:**
   - Only after written approval and verified archival export of all Phase 5 ERP records (with checksum verification), schedule a separate forward migration to retire unused tables.
   - Never run `DROP TABLE app.inventory_stock_ledger` in an automated rollback script.

## Known Verification Limitations

- Live PostgreSQL/Docker execution is required to verify runtime RLS enforcement, check constraints, idempotency conflicts, trigger rejection of `UPDATE`/`DELETE`, and role-level grants.
- Static/unit checks validate migration ordering, RLS directives, `BIGINT` minor-unit usage, absence of floating-point types, append-only trigger declaration, and absence of hardcoded secrets.
