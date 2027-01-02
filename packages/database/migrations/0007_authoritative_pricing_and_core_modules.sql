-- Phase 7 Hardening & Core ERP Modules (H-02, L-03):
-- - H-02: Add server-authoritative pricing columns (unit_price_minor, currency) to
--   app.inventory_products so sales order creation validates prices against the catalog.
-- - L-03: Add nullable revoked_by_user_id audit columns to app.membership_roles and
--   app.branch_access_scopes.
-- - Core ERP tenant-scoped tables with composite (tenant_id, id) primary keys,
--   composite foreign keys (ON DELETE RESTRICT), exact BIGINT minor units,
--   status allowlist CHECK constraints, idempotency keys where applicable,
--   ENABLE + FORCE ROW LEVEL SECURITY, default-deny tenant_scope policies,
--   REVOKE ALL FROM PUBLIC, and minimal runtime role grants.
--
-- Rollout & environment note:
-- - Preserves checksums of migrations 0001 through 0006 untouched.
-- - Grants are applied only to runtime roles that exist in the target cluster
--   (nirvor_runtime, nirvor_test_runtime).
-- - See ROLLOUT-0007.md for rollout order, verification SQL, and rollback notes.

-- H-02: Server-authoritative catalog pricing on app.inventory_products.
ALTER TABLE app.inventory_products
  ADD COLUMN IF NOT EXISTS unit_price_minor bigint NOT NULL DEFAULT 0;

ALTER TABLE app.inventory_products
  ADD COLUMN IF NOT EXISTS currency text NOT NULL DEFAULT 'BDT';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'app'
      AND c.relname = 'inventory_products'
      AND con.conname = 'inventory_products_unit_price_minor_check'
  ) THEN
    ALTER TABLE app.inventory_products
      ADD CONSTRAINT inventory_products_unit_price_minor_check
      CHECK (unit_price_minor >= 0);
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint con
    JOIN pg_class c ON c.oid = con.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'app'
      AND c.relname = 'inventory_products'
      AND con.conname = 'inventory_products_currency_iso_check'
  ) THEN
    ALTER TABLE app.inventory_products
      ADD CONSTRAINT inventory_products_currency_iso_check
      CHECK (currency ~ '^[A-Z]{3}$');
  END IF;
END $$;

-- L-03: Revocation actor columns on RBAC and branch scope assignments.
ALTER TABLE app.membership_roles
  ADD COLUMN IF NOT EXISTS revoked_by_user_id uuid REFERENCES app.users(id) ON DELETE RESTRICT;

ALTER TABLE app.branch_access_scopes
  ADD COLUMN IF NOT EXISTS revoked_by_user_id uuid REFERENCES app.users(id) ON DELETE RESTRICT;

-- Core ERP: Purchase orders (exact BIGINT minor units; idempotent via UNIQUE (tenant_id, command_id)).
CREATE TABLE IF NOT EXISTS app.purchase_orders (
  id uuid NOT NULL,
  tenant_id uuid NOT NULL REFERENCES app.tenants(id) ON DELETE RESTRICT,
  branch_id uuid,
  supplier_ref text NOT NULL CHECK (length(trim(supplier_ref)) > 0),
  command_id text NOT NULL CHECK (length(trim(command_id)) > 0),
  request_hash text CHECK (
    request_hash IS NULL
    OR (char_length(request_hash) = 64 AND request_hash ~ '^[0-9a-fA-F]{64}$')
  ),
  currency_code text NOT NULL CHECK (currency_code ~ '^[A-Z]{3}$'),
  subtotal_minor bigint NOT NULL CHECK (subtotal_minor >= 0),
  discount_minor bigint NOT NULL DEFAULT 0 CHECK (discount_minor >= 0),
  tax_minor bigint NOT NULL DEFAULT 0 CHECK (tax_minor >= 0),
  total_minor bigint NOT NULL CHECK (total_minor >= 0),
  status text NOT NULL DEFAULT 'draft' CHECK (
    status IN ('draft', 'approved', 'ordered', 'received', 'cancelled')
  ),
  revision integer NOT NULL DEFAULT 1 CHECK (revision >= 1),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, id),
  UNIQUE (tenant_id, command_id),
  FOREIGN KEY (tenant_id, branch_id) REFERENCES app.branches(tenant_id, id) ON DELETE RESTRICT,
  CHECK (discount_minor <= subtotal_minor),
  CHECK (total_minor = subtotal_minor - discount_minor + tax_minor)
);
CREATE INDEX IF NOT EXISTS purchase_orders_tenant_created_idx
  ON app.purchase_orders (tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS purchase_orders_tenant_status_idx
  ON app.purchase_orders (tenant_id, status, updated_at DESC);
CREATE INDEX IF NOT EXISTS purchase_orders_tenant_supplier_idx
  ON app.purchase_orders (tenant_id, supplier_ref);

-- Core ERP: Journal entries (double-entry header; idempotent via UNIQUE (tenant_id, command_id)).
CREATE TABLE IF NOT EXISTS app.journal_entries (
  id uuid NOT NULL,
  tenant_id uuid NOT NULL REFERENCES app.tenants(id) ON DELETE RESTRICT,
  branch_id uuid,
  command_id text NOT NULL CHECK (length(trim(command_id)) > 0),
  request_hash text CHECK (
    request_hash IS NULL
    OR (char_length(request_hash) = 64 AND request_hash ~ '^[0-9a-fA-F]{64}$')
  ),
  reference_code text NOT NULL CHECK (length(trim(reference_code)) > 0),
  entry_date date NOT NULL,
  currency_code text NOT NULL CHECK (currency_code ~ '^[A-Z]{3}$'),
  memo text,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'posted', 'reversed')),
  posted_at timestamptz,
  created_by_user_id uuid REFERENCES app.users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, id),
  UNIQUE (tenant_id, command_id),
  FOREIGN KEY (tenant_id, branch_id) REFERENCES app.branches(tenant_id, id) ON DELETE RESTRICT
);
CREATE INDEX IF NOT EXISTS journal_entries_tenant_date_idx
  ON app.journal_entries (tenant_id, entry_date DESC, created_at DESC);
CREATE INDEX IF NOT EXISTS journal_entries_tenant_status_idx
  ON app.journal_entries (tenant_id, status);

-- Core ERP: Journal lines (exact BIGINT minor units; strictly one-sided debit or credit).
CREATE TABLE IF NOT EXISTS app.journal_lines (
  id uuid NOT NULL,
  tenant_id uuid NOT NULL REFERENCES app.tenants(id) ON DELETE RESTRICT,
  journal_entry_id uuid NOT NULL,
  account_code text NOT NULL CHECK (length(trim(account_code)) > 0),
  debit_minor bigint NOT NULL DEFAULT 0 CHECK (debit_minor >= 0),
  credit_minor bigint NOT NULL DEFAULT 0 CHECK (credit_minor >= 0),
  line_memo text,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id, journal_entry_id) REFERENCES app.journal_entries(tenant_id, id) ON DELETE RESTRICT,
  CHECK (
    (debit_minor > 0 AND credit_minor = 0)
    OR (credit_minor > 0 AND debit_minor = 0)
  )
);
CREATE INDEX IF NOT EXISTS journal_lines_entry_idx
  ON app.journal_lines (tenant_id, journal_entry_id);
CREATE INDEX IF NOT EXISTS journal_lines_account_idx
  ON app.journal_lines (tenant_id, account_code);

-- Core ERP: Employees (stores opaque contact_ref only, never raw PII).
CREATE TABLE IF NOT EXISTS app.employees (
  id uuid NOT NULL,
  tenant_id uuid NOT NULL REFERENCES app.tenants(id) ON DELETE RESTRICT,
  branch_id uuid,
  employee_code text NOT NULL CHECK (length(trim(employee_code)) > 0),
  contact_ref text NOT NULL CHECK (length(trim(contact_ref)) > 0),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'on_leave', 'terminated')),
  hired_on date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, id),
  UNIQUE (tenant_id, employee_code),
  FOREIGN KEY (tenant_id, branch_id) REFERENCES app.branches(tenant_id, id) ON DELETE RESTRICT
);
CREATE INDEX IF NOT EXISTS employees_tenant_status_idx
  ON app.employees (tenant_id, status, employee_code);
CREATE INDEX IF NOT EXISTS employees_tenant_branch_idx
  ON app.employees (tenant_id, branch_id)
  WHERE branch_id IS NOT NULL;

-- Core ERP: Payroll runs (exact BIGINT minor units; idempotent via UNIQUE (tenant_id, command_id)).
CREATE TABLE IF NOT EXISTS app.payroll_runs (
  id uuid NOT NULL,
  tenant_id uuid NOT NULL REFERENCES app.tenants(id) ON DELETE RESTRICT,
  branch_id uuid,
  command_id text NOT NULL CHECK (length(trim(command_id)) > 0),
  request_hash text CHECK (
    request_hash IS NULL
    OR (char_length(request_hash) = 64 AND request_hash ~ '^[0-9a-fA-F]{64}$')
  ),
  currency_code text NOT NULL CHECK (currency_code ~ '^[A-Z]{3}$'),
  period_start date NOT NULL,
  period_end date NOT NULL,
  gross_minor bigint NOT NULL CHECK (gross_minor >= 0),
  deductions_minor bigint NOT NULL DEFAULT 0 CHECK (deductions_minor >= 0),
  net_minor bigint NOT NULL CHECK (net_minor >= 0),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'paid', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, id),
  UNIQUE (tenant_id, command_id),
  FOREIGN KEY (tenant_id, branch_id) REFERENCES app.branches(tenant_id, id) ON DELETE RESTRICT,
  CHECK (period_end >= period_start),
  CHECK (deductions_minor <= gross_minor),
  CHECK (net_minor = gross_minor - deductions_minor)
);
CREATE INDEX IF NOT EXISTS payroll_runs_tenant_period_idx
  ON app.payroll_runs (tenant_id, period_start DESC, period_end DESC);
CREATE INDEX IF NOT EXISTS payroll_runs_tenant_status_idx
  ON app.payroll_runs (tenant_id, status);

-- Core ERP: Projects.
CREATE TABLE IF NOT EXISTS app.projects (
  id uuid NOT NULL,
  tenant_id uuid NOT NULL REFERENCES app.tenants(id) ON DELETE RESTRICT,
  branch_id uuid,
  project_code text NOT NULL CHECK (length(trim(project_code)) > 0),
  name text NOT NULL CHECK (length(trim(name)) > 0),
  status text NOT NULL DEFAULT 'planned' CHECK (
    status IN ('planned', 'active', 'on_hold', 'completed', 'cancelled')
  ),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, id),
  UNIQUE (tenant_id, project_code),
  FOREIGN KEY (tenant_id, branch_id) REFERENCES app.branches(tenant_id, id) ON DELETE RESTRICT
);
CREATE INDEX IF NOT EXISTS projects_tenant_status_idx
  ON app.projects (tenant_id, status, updated_at DESC);

-- Core ERP: Project tasks.
CREATE TABLE IF NOT EXISTS app.project_tasks (
  id uuid NOT NULL,
  tenant_id uuid NOT NULL REFERENCES app.tenants(id) ON DELETE RESTRICT,
  project_id uuid NOT NULL,
  assignee_employee_id uuid,
  title text NOT NULL CHECK (length(trim(title)) > 0),
  status text NOT NULL DEFAULT 'todo' CHECK (
    status IN ('todo', 'in_progress', 'blocked', 'done', 'cancelled')
  ),
  due_date date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id, project_id) REFERENCES app.projects(tenant_id, id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id, assignee_employee_id) REFERENCES app.employees(tenant_id, id) ON DELETE RESTRICT
);
CREATE INDEX IF NOT EXISTS project_tasks_tenant_project_status_idx
  ON app.project_tasks (tenant_id, project_id, status);
CREATE INDEX IF NOT EXISTS project_tasks_tenant_assignee_idx
  ON app.project_tasks (tenant_id, assignee_employee_id)
  WHERE assignee_employee_id IS NOT NULL;

-- Enforce Row-Level Security with default-deny tenant isolation on all new tenant-scoped tables.
DO $$
DECLARE
  table_name text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY[
    'purchase_orders',
    'journal_entries',
    'journal_lines',
    'employees',
    'payroll_runs',
    'projects',
    'project_tasks'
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
REVOKE ALL ON app.purchase_orders, app.journal_entries, app.journal_lines,
  app.employees, app.payroll_runs, app.projects, app.project_tasks FROM PUBLIC;

-- Tightly-scoped least-privilege grants matching existing migration conventions.
DO $$
DECLARE
  runtime_role text;
BEGIN
  FOREACH runtime_role IN ARRAY ARRAY['nirvor_runtime', 'nirvor_test_runtime'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = runtime_role) THEN
      EXECUTE format('GRANT USAGE ON SCHEMA app TO %I', runtime_role);
      EXECUTE format(
        'GRANT SELECT, INSERT, UPDATE ON app.purchase_orders, app.journal_entries, app.journal_lines, app.employees, app.payroll_runs, app.projects, app.project_tasks TO %I',
        runtime_role
      );
    END IF;
  END LOOP;
END $$;
