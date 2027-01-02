-- Migration 0009: POS, Ecommerce, and Manufacturing tenant-scoped core module tables.
--
-- Adds:
-- - app.pos_sales: Point-of-sale transactions with exact BIGINT minor units,
--   payment_method allowlist, status allowlist, and command_id idempotency.
-- - app.ecommerce_orders: Multi-channel ecommerce orders (web, facebook, marketplace)
--   with optional courier_code, exact BIGINT minor units, status allowlist, and
--   command_id idempotency.
-- - app.manufacturing_work_orders: Production work orders linked to app.branches and
--   app.inventory_products with positive target_quantity, due_date, optimistic-lock
--   revision, status allowlist, and command_id idempotency.
--
-- Rollout & environment note:
-- - Preserves checksums of migrations 0001 through 0008 completely untouched.
-- - Enforces composite (tenant_id, id) PKs, composite FKs (ON DELETE RESTRICT),
--   ENABLE + FORCE ROW LEVEL SECURITY, default-deny tenant_scope policies,
--   REVOKE ALL FROM PUBLIC, and minimal SELECT, INSERT, UPDATE grants guarded
--   by IF EXISTS for nirvor_runtime and nirvor_test_runtime.
-- - See ROLLOUT-0009.md for rollout order, verification SQL, and rollback notes.

-- POS: Point-of-sale sales (exact BIGINT minor units; idempotent via UNIQUE (tenant_id, command_id)).
CREATE TABLE IF NOT EXISTS app.pos_sales (
  id uuid NOT NULL,
  tenant_id uuid NOT NULL REFERENCES app.tenants(id) ON DELETE RESTRICT,
  branch_id uuid,
  command_id text NOT NULL CHECK (length(trim(command_id)) > 0),
  request_hash text CHECK (
    request_hash IS NULL
    OR (char_length(request_hash) = 64 AND request_hash ~ '^[0-9a-fA-F]{64}$')
  ),
  payment_method text NOT NULL CHECK (
    payment_method IN ('cash', 'card', 'bkash', 'nagad', 'bank')
  ),
  total_minor bigint NOT NULL CHECK (total_minor >= 0),
  currency text NOT NULL DEFAULT 'BDT' CHECK (currency ~ '^[A-Z]{3}$'),
  status text NOT NULL DEFAULT 'completed' CHECK (
    status IN ('completed', 'voided', 'refunded')
  ),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, id),
  UNIQUE (tenant_id, command_id),
  FOREIGN KEY (tenant_id, branch_id) REFERENCES app.branches(tenant_id, id) ON DELETE RESTRICT
);
CREATE INDEX IF NOT EXISTS pos_sales_tenant_created_idx
  ON app.pos_sales (tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS pos_sales_tenant_status_idx
  ON app.pos_sales (tenant_id, status, updated_at DESC);
CREATE INDEX IF NOT EXISTS pos_sales_tenant_branch_idx
  ON app.pos_sales (tenant_id, branch_id)
  WHERE branch_id IS NOT NULL;

-- Ecommerce: Multi-channel orders (exact BIGINT minor units; idempotent via UNIQUE (tenant_id, command_id)).
CREATE TABLE IF NOT EXISTS app.ecommerce_orders (
  id uuid NOT NULL,
  tenant_id uuid NOT NULL REFERENCES app.tenants(id) ON DELETE RESTRICT,
  branch_id uuid,
  command_id text NOT NULL CHECK (length(trim(command_id)) > 0),
  request_hash text CHECK (
    request_hash IS NULL
    OR (char_length(request_hash) = 64 AND request_hash ~ '^[0-9a-fA-F]{64}$')
  ),
  channel text NOT NULL CHECK (
    channel IN ('web', 'facebook', 'marketplace')
  ),
  courier_code text,
  total_minor bigint NOT NULL CHECK (total_minor >= 0),
  currency text NOT NULL DEFAULT 'BDT' CHECK (currency ~ '^[A-Z]{3}$'),
  status text NOT NULL DEFAULT 'pending' CHECK (
    status IN ('pending', 'confirmed', 'packed', 'shipped', 'delivered', 'returned', 'canceled')
  ),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, id),
  UNIQUE (tenant_id, command_id),
  FOREIGN KEY (tenant_id, branch_id) REFERENCES app.branches(tenant_id, id) ON DELETE RESTRICT
);
CREATE INDEX IF NOT EXISTS ecommerce_orders_tenant_created_idx
  ON app.ecommerce_orders (tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS ecommerce_orders_tenant_status_idx
  ON app.ecommerce_orders (tenant_id, status, updated_at DESC);
CREATE INDEX IF NOT EXISTS ecommerce_orders_tenant_channel_idx
  ON app.ecommerce_orders (tenant_id, channel, created_at DESC);
CREATE INDEX IF NOT EXISTS ecommerce_orders_tenant_branch_idx
  ON app.ecommerce_orders (tenant_id, branch_id)
  WHERE branch_id IS NOT NULL;

-- Manufacturing: Work orders (composite FKs to branches and inventory_products; optimistic revision).
CREATE TABLE IF NOT EXISTS app.manufacturing_work_orders (
  id uuid NOT NULL,
  tenant_id uuid NOT NULL REFERENCES app.tenants(id) ON DELETE RESTRICT,
  branch_id uuid,
  product_id uuid NOT NULL,
  command_id text NOT NULL CHECK (length(trim(command_id)) > 0),
  request_hash text CHECK (
    request_hash IS NULL
    OR (char_length(request_hash) = 64 AND request_hash ~ '^[0-9a-fA-F]{64}$')
  ),
  bom_code text,
  target_quantity integer NOT NULL CHECK (target_quantity > 0),
  due_date date NOT NULL,
  revision integer NOT NULL DEFAULT 1 CHECK (revision >= 1),
  status text NOT NULL DEFAULT 'planned' CHECK (
    status IN ('planned', 'in_progress', 'completed', 'canceled')
  ),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, id),
  UNIQUE (tenant_id, command_id),
  FOREIGN KEY (tenant_id, branch_id) REFERENCES app.branches(tenant_id, id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id, product_id) REFERENCES app.inventory_products(tenant_id, id) ON DELETE RESTRICT
);
CREATE INDEX IF NOT EXISTS manufacturing_work_orders_tenant_due_idx
  ON app.manufacturing_work_orders (tenant_id, due_date ASC, created_at DESC);
CREATE INDEX IF NOT EXISTS manufacturing_work_orders_tenant_status_idx
  ON app.manufacturing_work_orders (tenant_id, status, updated_at DESC);
CREATE INDEX IF NOT EXISTS manufacturing_work_orders_tenant_product_idx
  ON app.manufacturing_work_orders (tenant_id, product_id);
CREATE INDEX IF NOT EXISTS manufacturing_work_orders_tenant_branch_idx
  ON app.manufacturing_work_orders (tenant_id, branch_id)
  WHERE branch_id IS NOT NULL;

-- Enforce Row-Level Security with default-deny tenant isolation on all new tenant-scoped tables.
DO $$
DECLARE
  table_name text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY[
    'pos_sales',
    'ecommerce_orders',
    'manufacturing_work_orders'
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
REVOKE ALL ON app.pos_sales, app.ecommerce_orders, app.manufacturing_work_orders FROM PUBLIC;

-- Tightly-scoped least-privilege grants matching existing migration conventions.
DO $$
DECLARE
  runtime_role text;
BEGIN
  FOREACH runtime_role IN ARRAY ARRAY['nirvor_runtime', 'nirvor_test_runtime'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = runtime_role) THEN
      EXECUTE format('GRANT USAGE ON SCHEMA app TO %I', runtime_role);
      EXECUTE format(
        'GRANT SELECT, INSERT, UPDATE ON app.pos_sales, app.ecommerce_orders, app.manufacturing_work_orders TO %I',
        runtime_role
      );
    END IF;
  END LOOP;
END $$;
