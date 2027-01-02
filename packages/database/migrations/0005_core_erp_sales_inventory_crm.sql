-- Phase 5 Core ERP: Tenant-scoped CRM leads (no raw PII), Sales orders/lines
-- (exact BIGINT minor units with idempotency), Inventory products, and append-only
-- Inventory stock ledger.
--
-- Rollout & environment note:
-- - This migration preserves checksums of 0001, 0002, 0003, and 0004.
-- - Grants are applied only to runtime roles that exist in the target cluster
--   (nirvor_runtime for production/staging, nirvor_test_runtime for local/CI test),
--   avoiding broad ALL privileges and keeping environment separation explicit.
-- - See ROLLOUT-0005.md for forward rollout order, verification SQL, and rollback notes.

-- CRM leads (Phase 5 boundary: stores opaque contact_ref only, never raw PII).
CREATE TABLE IF NOT EXISTS app.crm_leads (
  id uuid NOT NULL,
  tenant_id uuid NOT NULL REFERENCES app.tenants(id) ON DELETE RESTRICT,
  branch_id uuid,
  state text NOT NULL CHECK (length(trim(state)) > 0),
  revision integer NOT NULL DEFAULT 1 CHECK (revision >= 1),
  contact_ref text NOT NULL CHECK (length(trim(contact_ref)) > 0),
  reason_code text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id, branch_id) REFERENCES app.branches(tenant_id, id) ON DELETE RESTRICT
);
CREATE INDEX IF NOT EXISTS crm_leads_tenant_state_idx
  ON app.crm_leads (tenant_id, state, updated_at DESC);
CREATE INDEX IF NOT EXISTS crm_leads_tenant_branch_idx
  ON app.crm_leads (tenant_id, branch_id)
  WHERE branch_id IS NOT NULL;

-- Sales orders (exact BIGINT minor units; idempotent via UNIQUE (tenant_id, command_id)).
CREATE TABLE IF NOT EXISTS app.sales_orders (
  id uuid NOT NULL,
  tenant_id uuid NOT NULL REFERENCES app.tenants(id) ON DELETE RESTRICT,
  branch_id uuid,
  customer_ref text NOT NULL CHECK (length(trim(customer_ref)) > 0),
  command_id text NOT NULL CHECK (length(trim(command_id)) > 0),
  currency_code text NOT NULL CHECK (currency_code ~ '^[A-Z]{3}$'),
  subtotal_minor bigint NOT NULL CHECK (subtotal_minor >= 0),
  discount_minor bigint NOT NULL DEFAULT 0 CHECK (discount_minor >= 0),
  tax_minor bigint NOT NULL DEFAULT 0 CHECK (tax_minor >= 0),
  total_minor bigint NOT NULL CHECK (total_minor >= 0),
  status text NOT NULL DEFAULT 'draft' CHECK (length(trim(status)) > 0),
  revision integer NOT NULL DEFAULT 1 CHECK (revision >= 1),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, id),
  UNIQUE (tenant_id, command_id),
  FOREIGN KEY (tenant_id, branch_id) REFERENCES app.branches(tenant_id, id) ON DELETE RESTRICT,
  CHECK (discount_minor <= subtotal_minor),
  CHECK (total_minor = subtotal_minor - discount_minor + tax_minor)
);
CREATE INDEX IF NOT EXISTS sales_orders_tenant_created_idx
  ON app.sales_orders (tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS sales_orders_tenant_status_idx
  ON app.sales_orders (tenant_id, status, updated_at DESC);
CREATE INDEX IF NOT EXISTS sales_orders_tenant_customer_idx
  ON app.sales_orders (tenant_id, customer_ref);

-- Sales order lines (exact BIGINT minor units; composite FK enforces tenant ownership).
CREATE TABLE IF NOT EXISTS app.sales_order_lines (
  id uuid NOT NULL,
  tenant_id uuid NOT NULL REFERENCES app.tenants(id) ON DELETE RESTRICT,
  sales_order_id uuid NOT NULL,
  product_ref text NOT NULL CHECK (length(trim(product_ref)) > 0),
  quantity integer NOT NULL CHECK (quantity > 0),
  unit_price_minor bigint NOT NULL CHECK (unit_price_minor >= 0),
  line_total_minor bigint NOT NULL CHECK (line_total_minor >= 0),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id, sales_order_id) REFERENCES app.sales_orders(tenant_id, id) ON DELETE RESTRICT,
  CHECK (line_total_minor = quantity::bigint * unit_price_minor)
);
CREATE INDEX IF NOT EXISTS sales_order_lines_order_idx
  ON app.sales_order_lines (tenant_id, sales_order_id);

-- Inventory products master (tenant-scoped SKU uniqueness).
CREATE TABLE IF NOT EXISTS app.inventory_products (
  id uuid NOT NULL,
  tenant_id uuid NOT NULL REFERENCES app.tenants(id) ON DELETE RESTRICT,
  sku text NOT NULL CHECK (length(trim(sku)) > 0),
  name text NOT NULL CHECK (length(trim(name)) > 0),
  unit_code text NOT NULL CHECK (length(trim(unit_code)) > 0),
  reorder_level integer NOT NULL DEFAULT 0 CHECK (reorder_level >= 0),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, id),
  UNIQUE (tenant_id, sku)
);
CREATE UNIQUE INDEX IF NOT EXISTS inventory_products_tenant_sku_ci
  ON app.inventory_products (tenant_id, lower(sku));
CREATE INDEX IF NOT EXISTS inventory_products_tenant_active_idx
  ON app.inventory_products (tenant_id, is_active, sku);

-- Append-only immutable inventory stock ledger.
CREATE TABLE IF NOT EXISTS app.inventory_stock_ledger (
  id uuid NOT NULL,
  tenant_id uuid NOT NULL REFERENCES app.tenants(id) ON DELETE RESTRICT,
  branch_id uuid,
  product_id uuid NOT NULL,
  warehouse_code text NOT NULL CHECK (length(trim(warehouse_code)) > 0),
  command_id text NOT NULL CHECK (length(trim(command_id)) > 0),
  delta_quantity integer NOT NULL CHECK (delta_quantity <> 0),
  reason_code text NOT NULL CHECK (length(trim(reason_code)) > 0),
  actor_user_id uuid REFERENCES app.users(id) ON DELETE RESTRICT,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, id),
  UNIQUE (tenant_id, command_id),
  FOREIGN KEY (tenant_id, branch_id) REFERENCES app.branches(tenant_id, id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id, product_id) REFERENCES app.inventory_products(tenant_id, id) ON DELETE RESTRICT
);
CREATE INDEX IF NOT EXISTS inventory_stock_ledger_product_wh_idx
  ON app.inventory_stock_ledger (tenant_id, product_id, warehouse_code, occurred_at DESC);
CREATE INDEX IF NOT EXISTS inventory_stock_ledger_branch_occurred_idx
  ON app.inventory_stock_ledger (tenant_id, branch_id, occurred_at DESC)
  WHERE branch_id IS NOT NULL;

-- Enforce append-only semantics at the database layer for inventory_stock_ledger.
CREATE OR REPLACE FUNCTION app.prevent_inventory_stock_ledger_mutation()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog
AS $$
BEGIN
  RAISE EXCEPTION 'app.inventory_stock_ledger is append-only; % is not permitted', TG_OP;
END;
$$;
REVOKE ALL ON FUNCTION app.prevent_inventory_stock_ledger_mutation() FROM PUBLIC;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_trigger t
    JOIN pg_class c ON c.oid = t.tgrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'app'
      AND c.relname = 'inventory_stock_ledger'
      AND t.tgname = 'inventory_stock_ledger_append_only'
  ) THEN
    CREATE TRIGGER inventory_stock_ledger_append_only
      BEFORE UPDATE OR DELETE ON app.inventory_stock_ledger
      FOR EACH ROW
      EXECUTE FUNCTION app.prevent_inventory_stock_ledger_mutation();
  END IF;
END $$;

-- Enforce Row-Level Security with default-deny tenant isolation on all new tenant-scoped tables.
DO $$
DECLARE
  table_name text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY[
    'crm_leads',
    'sales_orders',
    'sales_order_lines',
    'inventory_products',
    'inventory_stock_ledger'
  ] LOOP
    EXECUTE format('ALTER TABLE app.%I ENABLE ROW LEVEL SECURITY', table_name);
    EXECUTE format('ALTER TABLE app.%I FORCE ROW LEVEL SECURITY', table_name);
    IF NOT EXISTS (
      SELECT 1
      FROM pg_policies
      WHERE schemaname = 'app'
        AND tablename = table_name
        AND policyname = 'tenant_scope'
    ) THEN
      EXECUTE format(
        'CREATE POLICY tenant_scope ON app.%I USING (tenant_id = app.current_tenant_id()) WITH CHECK (tenant_id = app.current_tenant_id())',
        table_name
      );
    END IF;
  END LOOP;
END $$;

-- Default-deny public access on all newly introduced tables.
REVOKE ALL ON app.crm_leads, app.sales_orders, app.sales_order_lines,
  app.inventory_products, app.inventory_stock_ledger FROM PUBLIC;

-- Tightly-scoped least-privilege grants matching existing migration conventions.
-- NOTE: Never grant ALL privileges and never grant UPDATE/DELETE/TRUNCATE on
-- app.inventory_stock_ledger.
DO $$
DECLARE
  runtime_role text;
BEGIN
  FOREACH runtime_role IN ARRAY ARRAY['nirvor_runtime', 'nirvor_test_runtime'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = runtime_role) THEN
      EXECUTE format('GRANT USAGE ON SCHEMA app TO %I', runtime_role);
      EXECUTE format(
        'GRANT SELECT, INSERT, UPDATE ON app.crm_leads, app.sales_orders, app.sales_order_lines, app.inventory_products TO %I',
        runtime_role
      );
      EXECUTE format(
        'GRANT SELECT, INSERT ON app.inventory_stock_ledger TO %I',
        runtime_role
      );
    END IF;
  END LOOP;
END $$;
