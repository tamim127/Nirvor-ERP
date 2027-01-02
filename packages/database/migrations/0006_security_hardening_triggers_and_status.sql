-- Slice 2 Security Hardening (M-02, M-04, M-05):
-- - M-02: Add BEFORE TRUNCATE statement-level triggers on append-only tables
--   (app.security_audit_events and app.inventory_stock_ledger), reusing the existing
--   pg_catalog-safe guard functions from migrations 0004 and 0005.
-- - M-04: Enforce CHECK constraints for allowed state/status values on
--   app.crm_leads.state and app.sales_orders.status.
-- - M-05: Add nullable request_hash TEXT columns with 64-character hex SHA-256 checks on
--   app.sales_orders and app.inventory_stock_ledger for idempotency conflict detection.
--
-- Rollout & environment note:
-- - This migration preserves checksums of 0001, 0002, 0003, 0004, and 0005.
-- - All operations are additive/hardening and idempotent.
-- - See ROLLOUT-0006.md for pre-deployment checks, verification SQL, and rollback notes.

-- M-02: Defense-in-depth BEFORE TRUNCATE triggers on append-only audit & stock ledger tables.
-- Reuses app.prevent_security_audit_mutation() (0004) and
-- app.prevent_inventory_stock_ledger_mutation() (0005), both defined with
-- SET search_path = pg_catalog and REVOKE ALL FROM PUBLIC.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_trigger t
    JOIN pg_class c ON c.oid = t.tgrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'app'
      AND c.relname = 'security_audit_events'
      AND t.tgname = 'security_audit_events_no_truncate'
  ) THEN
    CREATE TRIGGER security_audit_events_no_truncate
      BEFORE TRUNCATE ON app.security_audit_events
      FOR EACH STATEMENT
      EXECUTE FUNCTION app.prevent_security_audit_mutation();
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_trigger t
    JOIN pg_class c ON c.oid = t.tgrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'app'
      AND c.relname = 'inventory_stock_ledger'
      AND t.tgname = 'inventory_stock_ledger_no_truncate'
  ) THEN
    CREATE TRIGGER inventory_stock_ledger_no_truncate
      BEFORE TRUNCATE ON app.inventory_stock_ledger
      FOR EACH STATEMENT
      EXECUTE FUNCTION app.prevent_inventory_stock_ledger_mutation();
  END IF;
END $$;

-- M-04: Explicit CHECK constraints for allowed state/status values.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'app'
      AND c.relname = 'crm_leads'
      AND con.conname = 'crm_leads_state_allowed_check'
  ) THEN
    ALTER TABLE app.crm_leads
      ADD CONSTRAINT crm_leads_state_allowed_check
      CHECK (state IN ('new', 'qualified', 'disqualified', 'converted'));
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'app'
      AND c.relname = 'sales_orders'
      AND con.conname = 'sales_orders_status_allowed_check'
  ) THEN
    ALTER TABLE app.sales_orders
      ADD CONSTRAINT sales_orders_status_allowed_check
      CHECK (status IN ('draft', 'confirmed', 'in_delivery', 'completed', 'cancelled'));
  END IF;
END $$;

-- M-05: Nullable request_hash columns for canonical idempotency payload conflict detection
-- (SHA-256 hex digest: 64 hex chars when non-null).
ALTER TABLE app.sales_orders
  ADD COLUMN IF NOT EXISTS request_hash text;

ALTER TABLE app.inventory_stock_ledger
  ADD COLUMN IF NOT EXISTS request_hash text;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'app'
      AND c.relname = 'sales_orders'
      AND con.conname = 'sales_orders_request_hash_hex64_check'
  ) THEN
    ALTER TABLE app.sales_orders
      ADD CONSTRAINT sales_orders_request_hash_hex64_check
      CHECK (
        request_hash IS NULL
        OR (char_length(request_hash) = 64 AND request_hash ~ '^[0-9a-fA-F]{64}$')
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'app'
      AND c.relname = 'inventory_stock_ledger'
      AND con.conname = 'inventory_stock_ledger_request_hash_hex64_check'
  ) THEN
    ALTER TABLE app.inventory_stock_ledger
      ADD CONSTRAINT inventory_stock_ledger_request_hash_hex64_check
      CHECK (
        request_hash IS NULL
        OR (char_length(request_hash) = 64 AND request_hash ~ '^[0-9a-fA-F]{64}$')
      );
  END IF;
END $$;
