# Migration 0006 Rollout & Rollback Notes

**Migration:** `0006_security_hardening_triggers_and_status.sql`  
**Phase:** Security Hardening (Audit Slice 2 Findings `M-02`, `M-04`, `M-05`)  
**Owner:** Nirvor ERP Database Team

## Summary of Changes

1. **M-02 (`BEFORE TRUNCATE` triggers on append-only tables):**
   - Adds statement-level `BEFORE TRUNCATE` trigger `security_audit_events_no_truncate` on `app.security_audit_events` reusing `app.prevent_security_audit_mutation()` (`SET search_path = pg_catalog`).
   - Adds statement-level `BEFORE TRUNCATE` trigger `inventory_stock_ledger_no_truncate` on `app.inventory_stock_ledger` reusing `app.prevent_inventory_stock_ledger_mutation()` (`SET search_path = pg_catalog`).
   - Existing `BEFORE UPDATE OR DELETE` row-level triggers remain unchanged.

2. **M-04 (Allowed value `CHECK` constraints):**
   - Adds `crm_leads_state_allowed_check` on `app.crm_leads`: `state IN ('new', 'qualified', 'disqualified', 'converted')`.
   - Adds `sales_orders_status_allowed_check` on `app.sales_orders`: `status IN ('draft', 'confirmed', 'in_delivery', 'completed', 'cancelled')`.

3. **M-05 (Idempotency payload hash columns):**
   - Adds nullable `request_hash text` column (`ADD COLUMN IF NOT EXISTS`) to `app.sales_orders` and `app.inventory_stock_ledger`.
   - Adds `sales_orders_request_hash_hex64_check` and `inventory_stock_ledger_request_hash_hex64_check` enforcing `request_hash IS NULL OR (char_length(request_hash) = 64 AND request_hash ~ '^[0-9a-fA-F]{64}$')`.

## Pre-Deployment Checklist

- [ ] Confirm PostgreSQL backup/snapshot is current before applying to staging or production.
- [ ] Verify migrations `0001`–`0005` are recorded in `migration_meta.history` with unmodified checksums.
- [ ] Pre-check for any legacy rows that would violate the new `CHECK` constraints:
  ```sql
  SELECT DISTINCT state FROM app.crm_leads
  WHERE state NOT IN ('new', 'qualified', 'disqualified', 'converted');

  SELECT DISTINCT status FROM app.sales_orders
  WHERE status NOT IN ('draft', 'confirmed', 'in_delivery', 'completed', 'cancelled');
  ```
- [ ] Ensure no long-running DDL locks exist on `app.security_audit_events`, `app.crm_leads`, `app.sales_orders`, or `app.inventory_stock_ledger` (migration runner enforces `SET LOCAL lock_timeout = '3s'`).

## Forward Rollout Order

1. Apply database migration `0006_security_hardening_triggers_and_status.sql` via the versioned migration runner (`packages/database/src/migrate.ts`).
   - All changes are backward-compatible (`request_hash` is nullable; triggers and constraints are guarded idempotently).
   - No existing data is rewritten or deleted.
2. Execute the post-migration verification SQL below.
3. Deploy application changes that compute canonical SHA-256 `request_hash` values and return `409 Conflict` when a repeated `command_id` carries a different `request_hash`.

## Post-Migration Verification SQL

```sql
-- 1. Confirm BEFORE TRUNCATE triggers exist and are enabled.
SELECT
  c.relname AS table_name,
  t.tgname AS trigger_name,
  t.tgenabled
FROM pg_trigger t
JOIN pg_class c ON c.oid = t.tgrelid
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'app'
  AND t.tgname IN (
    'security_audit_events_no_truncate',
    'inventory_stock_ledger_no_truncate'
  )
ORDER BY c.relname, t.tgname;

-- 2. Confirm CHECK constraints exist on crm_leads, sales_orders, and inventory_stock_ledger.
SELECT
  c.relname AS table_name,
  con.conname AS constraint_name,
  pg_get_constraintdef(con.oid) AS definition
FROM pg_constraint con
JOIN pg_class c ON c.oid = con.conrelid
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'app'
  AND con.conname IN (
    'crm_leads_state_allowed_check',
    'sales_orders_status_allowed_check',
    'sales_orders_request_hash_hex64_check',
    'inventory_stock_ledger_request_hash_hex64_check'
  )
ORDER BY c.relname, con.conname;

-- 3. Confirm request_hash column exists and is nullable text on both idempotent tables.
SELECT table_name, column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = 'app'
  AND table_name IN ('sales_orders', 'inventory_stock_ledger')
  AND column_name = 'request_hash'
ORDER BY table_name;

-- 4. Verify TRUNCATE is rejected on both append-only tables (run inside a rolled-back tx).
BEGIN;
TRUNCATE TABLE app.security_audit_events; -- Expect exception
ROLLBACK;

BEGIN;
TRUNCATE TABLE app.inventory_stock_ledger; -- Expect exception
ROLLBACK;
```

## Rollback Strategy

**Important:** Never drop `app.security_audit_events` or `app.inventory_stock_ledger`, and prefer forward-fix migrations over destructive rollback.

1. **Application Rollback (Preferred):**
   - Because `request_hash` is nullable and triggers/constraints enforce existing contract rules, older application versions remain compatible without reverting the schema.
2. **Constraint/Trigger Removal (Emergency Only, via Forward Migration):**
   - Only if an approved business change requires relaxing a state/status allowlist or disabling a trigger temporarily, issue a documented forward migration:
     ```sql
     -- Example only; do not run ad hoc in production without change approval.
     DROP TRIGGER IF EXISTS security_audit_events_no_truncate ON app.security_audit_events;
     DROP TRIGGER IF EXISTS inventory_stock_ledger_no_truncate ON app.inventory_stock_ledger;
     ALTER TABLE app.crm_leads DROP CONSTRAINT IF EXISTS crm_leads_state_allowed_check;
     ALTER TABLE app.sales_orders DROP CONSTRAINT IF EXISTS sales_orders_status_allowed_check;
     ```
   - Leave `request_hash` columns intact to avoid losing recorded idempotency digests.

## Known Verification Limitations

- Live PostgreSQL/Docker execution is required to verify `TRUNCATE` rejection, invalid `state`/`status` rejection, and `request_hash` length/hex validation at runtime.
- Static/unit tests validate sequential ordering, trigger declarations, constraint definitions, `request_hash` column declarations, and absence of hardcoded secrets.
