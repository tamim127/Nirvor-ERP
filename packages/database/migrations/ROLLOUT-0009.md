# Migration 0009 Rollout & Rollback Notes

**Migration:** `0009_pos_ecommerce_manufacturing.sql`  
**Phase:** Core ERP Module Schema (`POS`, `Ecommerce`, `Manufacturing`)  
**Owner:** Nirvor ERP Database Team

## Summary of Changes

1. **Adds three tenant-scoped core module tables** (preserving migrations `0001`–`0008` completely untouched):
   - `app.pos_sales`: composite `(tenant_id, id)` PK, composite FK to `app.branches(tenant_id, id)` (`ON DELETE RESTRICT`), `UNIQUE (tenant_id, command_id)`, nullable 64-char hex `request_hash`, `payment_method` allowlist (`cash`, `card`, `bkash`, `nagad`, `bank`), exact `BIGINT` `total_minor >= 0`, `currency` ISO-4217 3-letter uppercase defaulting to `'BDT'`, `status` allowlist (`completed`, `voided`, `refunded`).
   - `app.ecommerce_orders`: composite `(tenant_id, id)` PK, composite FK to `app.branches(tenant_id, id)` (`ON DELETE RESTRICT`), `UNIQUE (tenant_id, command_id)`, nullable 64-char hex `request_hash`, `channel` allowlist (`web`, `facebook`, `marketplace`), optional `courier_code`, exact `BIGINT` `total_minor >= 0`, `currency` ISO-4217 3-letter uppercase defaulting to `'BDT'`, `status` allowlist (`pending`, `confirmed`, `packed`, `shipped`, `delivered`, `returned`, `canceled`).
   - `app.manufacturing_work_orders`: composite `(tenant_id, id)` PK, composite FKs to `app.branches(tenant_id, id)` and `app.inventory_products(tenant_id, id)` (`ON DELETE RESTRICT`), `UNIQUE (tenant_id, command_id)`, nullable 64-char hex `request_hash`, optional `bom_code`, `target_quantity integer NOT NULL CHECK (target_quantity > 0)`, `due_date date NOT NULL`, `revision integer NOT NULL DEFAULT 1 CHECK (revision >= 1)`, `status` allowlist (`planned`, `in_progress`, `completed`, `canceled`).

2. **Row-Level Security and least-privilege grants:**
   - All 3 new tables have `ENABLE ROW LEVEL SECURITY`, `FORCE ROW LEVEL SECURITY`, default-deny `tenant_scope` policy (`USING (tenant_id = app.current_tenant_id()) WITH CHECK (tenant_id = app.current_tenant_id())`).
   - `REVOKE ALL ON app.pos_sales, app.ecommerce_orders, app.manufacturing_work_orders FROM PUBLIC;`
   - Minimal `SELECT, INSERT, UPDATE` grants guarded by `IF EXISTS` for `nirvor_runtime` and `nirvor_test_runtime`.

## Pre-Deployment Checklist

- [ ] Confirm PostgreSQL backup/snapshot is current before applying to staging or production.
- [ ] Verify migrations `0001`–`0008` are recorded in `migration_meta.history` with unmodified checksums.
- [ ] Ensure `app.branches` and `app.inventory_products` have composite `(tenant_id, id)` unique/primary keys (created in `0003` and `0005`).

## Forward Rollout Order

1. Apply database migration `0009_pos_ecommerce_manufacturing.sql` via `packages/database/src/migrate.ts`.
2. Run the post-migration verification SQL below.
3. Deploy application code consuming `app.pos_sales`, `app.ecommerce_orders`, and `app.manufacturing_work_orders`.

## Post-Migration Verification SQL

```sql
-- 1. Confirm RLS is enabled and forced on all 3 new tables.
SELECT c.relname, c.relrowsecurity, c.relforcerowsecurity
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'app'
  AND c.relname IN (
    'pos_sales',
    'ecommerce_orders',
    'manufacturing_work_orders'
  )
ORDER BY c.relname;

-- 2. Confirm tenant_scope policies exist.
SELECT tablename, policyname, cmd, qual, with_check
FROM pg_policies
WHERE schemaname = 'app'
  AND tablename IN (
    'pos_sales',
    'ecommerce_orders',
    'manufacturing_work_orders'
  )
ORDER BY tablename, policyname;

-- 3. Confirm CHECK constraints on all 3 tables.
SELECT c.relname AS table_name, con.conname, pg_get_constraintdef(con.oid)
FROM pg_constraint con
JOIN pg_class c ON c.oid = con.conrelid
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'app'
  AND c.relname IN (
    'pos_sales',
    'ecommerce_orders',
    'manufacturing_work_orders'
  )
  AND con.contype = 'c'
ORDER BY c.relname, con.conname;
```

## Rollback Strategy

**Important:** Prefer forward-fix migrations over destructive drops.

1. **Application Rollback (Preferred):** Migration `0009` is purely additive and does not modify any existing table, column, or constraint. Older application binaries remain fully compatible.
2. **Data Recovery:** Before dropping any of the new tables in a non-production recovery drill, confirm zero rows exist and take a backup. Never drop financial/order/work-order tables in production without an approved retention and migration plan.

## Known Verification Limitations

- Live PostgreSQL/Docker execution is required to verify runtime RLS enforcement, composite FK rejection of cross-tenant references, `ON DELETE RESTRICT` behavior, and `CHECK` constraints.
- Unit tests verify sequential migration numbering, RLS declarations, allowlist/minor-unit/idempotency constraints, least-privilege grants, and absence of hardcoded secrets.
