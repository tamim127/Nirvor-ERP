-- Phase 2 Remediation: Tenant-scoped RBAC, branch access scopes, hardened append-only
-- security audit events, and tightly-scoped EXECUTE grant on app.current_tenant_id().
--
-- Rollout & environment note:
-- - This migration preserves checksums of 0001, 0002, and 0003.
-- - Grants are applied only to runtime roles that exist in the target cluster
--   (nirvor_runtime for production/staging, nirvor_test_runtime for local/CI test),
--   avoiding broad ALL privileges and keeping environment separation explicit.
-- - See ROLLOUT-0004.md for forward rollout order, verification SQL, and rollback notes.

CREATE TABLE IF NOT EXISTS app.roles (
  tenant_id uuid NOT NULL REFERENCES app.tenants(id) ON DELETE RESTRICT,
  id uuid NOT NULL,
  code text NOT NULL,
  name text NOT NULL,
  description text,
  is_system boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'deprecated', 'disabled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, id),
  UNIQUE (tenant_id, code)
);
CREATE UNIQUE INDEX IF NOT EXISTS roles_tenant_code_ci
  ON app.roles (tenant_id, lower(code));

CREATE TABLE IF NOT EXISTS app.permissions (
  tenant_id uuid NOT NULL REFERENCES app.tenants(id) ON DELETE RESTRICT,
  id uuid NOT NULL,
  code text NOT NULL,
  module text NOT NULL,
  action text NOT NULL,
  description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, id),
  UNIQUE (tenant_id, code)
);
CREATE UNIQUE INDEX IF NOT EXISTS permissions_tenant_code_ci
  ON app.permissions (tenant_id, lower(code));
CREATE INDEX IF NOT EXISTS permissions_tenant_module_idx
  ON app.permissions (tenant_id, module, action);

CREATE TABLE IF NOT EXISTS app.role_permissions (
  tenant_id uuid NOT NULL REFERENCES app.tenants(id) ON DELETE RESTRICT,
  role_id uuid NOT NULL,
  permission_id uuid NOT NULL,
  granted_at timestamptz NOT NULL DEFAULT now(),
  granted_by_user_id uuid REFERENCES app.users(id) ON DELETE RESTRICT,
  PRIMARY KEY (tenant_id, role_id, permission_id),
  FOREIGN KEY (tenant_id, role_id) REFERENCES app.roles(tenant_id, id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id, permission_id) REFERENCES app.permissions(tenant_id, id) ON DELETE RESTRICT
);
CREATE INDEX IF NOT EXISTS role_permissions_permission_idx
  ON app.role_permissions (tenant_id, permission_id);

CREATE TABLE IF NOT EXISTS app.membership_roles (
  tenant_id uuid NOT NULL REFERENCES app.tenants(id) ON DELETE RESTRICT,
  user_id uuid NOT NULL,
  role_id uuid NOT NULL,
  assigned_at timestamptz NOT NULL DEFAULT now(),
  assigned_by_user_id uuid REFERENCES app.users(id) ON DELETE RESTRICT,
  revoked_at timestamptz,
  PRIMARY KEY (tenant_id, user_id, role_id),
  FOREIGN KEY (tenant_id, user_id) REFERENCES app.memberships(tenant_id, user_id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id, role_id) REFERENCES app.roles(tenant_id, id) ON DELETE RESTRICT
);
CREATE INDEX IF NOT EXISTS membership_roles_active_idx
  ON app.membership_roles (tenant_id, user_id)
  WHERE revoked_at IS NULL;

CREATE TABLE IF NOT EXISTS app.branch_access_scopes (
  tenant_id uuid NOT NULL REFERENCES app.tenants(id) ON DELETE RESTRICT,
  user_id uuid NOT NULL,
  branch_id uuid NOT NULL,
  scope_type text NOT NULL DEFAULT 'explicit' CHECK (scope_type IN ('explicit', 'read_only', 'managed')),
  granted_at timestamptz NOT NULL DEFAULT now(),
  granted_by_user_id uuid REFERENCES app.users(id) ON DELETE RESTRICT,
  revoked_at timestamptz,
  PRIMARY KEY (tenant_id, user_id, branch_id),
  FOREIGN KEY (tenant_id, user_id) REFERENCES app.memberships(tenant_id, user_id) ON DELETE RESTRICT,
  FOREIGN KEY (tenant_id, branch_id) REFERENCES app.branches(tenant_id, id) ON DELETE RESTRICT
);
CREATE INDEX IF NOT EXISTS branch_access_scopes_active_idx
  ON app.branch_access_scopes (tenant_id, user_id, branch_id)
  WHERE revoked_at IS NULL;

-- Hardened append-only security audit event log.
CREATE TABLE IF NOT EXISTS app.security_audit_events (
  id uuid NOT NULL,
  tenant_id uuid NOT NULL REFERENCES app.tenants(id) ON DELETE RESTRICT,
  branch_id uuid,
  actor_user_id uuid REFERENCES app.users(id) ON DELETE RESTRICT,
  correlation_id text NOT NULL,
  action text NOT NULL,
  resource_type text NOT NULL,
  resource_id uuid,
  outcome text NOT NULL CHECK (outcome IN ('allowed', 'denied', 'succeeded', 'failed')),
  metadata_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id, branch_id) REFERENCES app.branches(tenant_id, id) ON DELETE RESTRICT
);
CREATE INDEX IF NOT EXISTS security_audit_events_tenant_occurred_idx
  ON app.security_audit_events (tenant_id, occurred_at DESC);
CREATE INDEX IF NOT EXISTS security_audit_events_correlation_idx
  ON app.security_audit_events (tenant_id, correlation_id);
CREATE INDEX IF NOT EXISTS security_audit_events_actor_idx
  ON app.security_audit_events (tenant_id, actor_user_id, occurred_at DESC);

-- Enforce append-only semantics at the database layer for security_audit_events.
CREATE OR REPLACE FUNCTION app.prevent_security_audit_mutation()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog
AS $$
BEGIN
  RAISE EXCEPTION 'app.security_audit_events is append-only; % is not permitted', TG_OP;
END;
$$;
REVOKE ALL ON FUNCTION app.prevent_security_audit_mutation() FROM PUBLIC;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_trigger t
    JOIN pg_class c ON c.oid = t.tgrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'app'
      AND c.relname = 'security_audit_events'
      AND t.tgname = 'security_audit_events_append_only'
  ) THEN
    CREATE TRIGGER security_audit_events_append_only
      BEFORE UPDATE OR DELETE ON app.security_audit_events
      FOR EACH ROW
      EXECUTE FUNCTION app.prevent_security_audit_mutation();
  END IF;
END $$;

-- Enforce Row-Level Security with default-deny tenant isolation on all new tenant-scoped tables.
DO $$
DECLARE
  table_name text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY[
    'roles',
    'permissions',
    'role_permissions',
    'membership_roles',
    'branch_access_scopes',
    'security_audit_events'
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
REVOKE ALL ON app.roles, app.permissions, app.role_permissions,
  app.membership_roles, app.branch_access_scopes, app.security_audit_events FROM PUBLIC;

-- Tightly-scoped least-privilege grants matching the existing migration pattern.
-- NOTE: Only grant EXECUTE on app.current_tenant_id() and minimal DML per role that exists
-- in the current environment; never grant ALL privileges and never grant UPDATE/DELETE/TRUNCATE
-- on app.security_audit_events.
DO $$
DECLARE
  runtime_role text;
BEGIN
  FOREACH runtime_role IN ARRAY ARRAY['nirvor_runtime', 'nirvor_test_runtime'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = runtime_role) THEN
      EXECUTE format('GRANT USAGE ON SCHEMA app TO %I', runtime_role);
      EXECUTE format('GRANT EXECUTE ON FUNCTION app.current_tenant_id() TO %I', runtime_role);
      EXECUTE format(
        'GRANT SELECT, INSERT, UPDATE ON app.roles, app.permissions, app.role_permissions, app.membership_roles, app.branch_access_scopes TO %I',
        runtime_role
      );
      EXECUTE format(
        'GRANT SELECT, INSERT ON app.security_audit_events TO %I',
        runtime_role
      );
    END IF;
  END LOOP;
END $$;
