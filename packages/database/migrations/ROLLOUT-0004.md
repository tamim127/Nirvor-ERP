# Migration 0004 Rollout & Rollback Notes

**Migration:** `0004_phase2_rls_remediation_and_rbac.sql`  
**Phase:** Phase 2 Remediation (RBAC, Branch Access Scopes, Security Audit Log, Tenant-Context Grant)  
**Owner:** Nirvor ERP Database Team

## Summary of Changes

1. Creates tenant-scoped RBAC tables under schema `app`:
   - `app.roles`
   - `app.permissions`
   - `app.role_permissions`
   - `app.membership_roles`
   - `app.branch_access_scopes`
2. Creates hardened append-only `app.security_audit_events` with a `BEFORE UPDATE OR DELETE` trigger (`app.prevent_security_audit_mutation()`).
3. Enables and forces PostgreSQL Row-Level Security (`ENABLE ROW LEVEL SECURITY` + `FORCE ROW LEVEL SECURITY`) with `tenant_scope` policies on all six tables.
4. Revokes `ALL` privileges from `PUBLIC` and grants minimal privileges only to existing runtime roles (`nirvor_runtime`, `nirvor_test_runtime`).
5. Grants `EXECUTE` on `app.current_tenant_id()` explicitly to the runtime roles (never `PUBLIC`, never `ALL`).

## Pre-Deployment Checklist

- [ ] Confirm PostgreSQL backup/snapshot is current before applying to staging or production.
- [ ] Verify migrations `0001_foundation.sql`, `0002_database_defaults.sql`, and `0003_identity_tenant_access.sql` are already recorded in `migration_meta.history` with unmodified checksums.
- [ ] Confirm which runtime role(s) exist in the target environment (`nirvor_runtime` in production/staging; `nirvor_test_runtime` in local/CI).
- [ ] Ensure no long-running DDL locks exist on `app.tenants`, `app.users`, `app.memberships`, or `app.branches` (migration runner enforces `SET LOCAL lock_timeout = '3s'`).

## Forward Rollout Order

1. Apply database migration `0004_phase2_rls_remediation_and_rbac.sql` via the versioned migration runner (`packages/database/src/migrate.ts`).
   - All statements are wrapped in a single transaction with `SET LOCAL lock_timeout = '3s'`.
   - New tables are additive; existing Phase 2 tables and rows are not altered or locked for rewriting.
2. Run the verification SQL queries below against the target environment.
3. Deploy application code that begins reading/writing RBAC tables, `branch_access_scopes`, and `security_audit_events` inside explicit tenant-context transactions (`SET LOCAL app.tenant_id = ...`).
4. Backfill default roles, permissions, role assignments, and branch scopes via an idempotent, tenant-scoped seed/backfill job after deployment.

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
    'roles',
    'permissions',
    'role_permissions',
    'membership_roles',
    'branch_access_scopes',
    'security_audit_events'
  )
ORDER BY c.relname;

-- 2. Confirm tenant_scope policy exists on every new table.
SELECT schemaname, tablename, policyname, cmd, qual, with_check
FROM pg_policies
WHERE schemaname = 'app'
  AND tablename IN (
    'roles',
    'permissions',
    'role_permissions',
    'membership_roles',
    'branch_access_scopes',
    'security_audit_events'
  )
ORDER BY tablename;

-- 3. Confirm default-deny on app.current_tenant_id() and explicit EXECUTE grant.
SELECT
  proname,
  proacl
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'app'
  AND p.proname = 'current_tenant_id';

-- 4. Confirm append-only trigger exists on app.security_audit_events.
SELECT t.tgname, t.tgenabled
FROM pg_trigger t
JOIN pg_class c ON c.oid = t.tgrelid
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'app'
  AND c.relname = 'security_audit_events'
  AND t.tgname = 'security_audit_events_append_only';

-- 5. Confirm runtime roles do NOT have UPDATE/DELETE/TRUNCATE on app.security_audit_events.
SELECT grantee, privilege_type
FROM information_schema.role_table_grants
WHERE table_schema = 'app'
  AND table_name = 'security_audit_events'
ORDER BY grantee, privilege_type;

-- 6. Verify default-deny behavior without tenant context (expect 0 rows).
BEGIN;
SELECT count(*) FROM app.roles;
SELECT count(*) FROM app.security_audit_events;
ROLLBACK;
```

## Rollback Strategy

**Important:** Never silently drop `app.security_audit_events` or destroy audit history during a rollback.

1. **Application Rollback (Preferred):**
   - Because `0004` is strictly additive, roll back the application release first so it stops writing to the new tables.
   - Leave the tables, RLS policies, and audit rows intact.

2. **Access Revocation (If Needed Immediately):**
   - Revoke DML grants from the runtime role while preserving all data and audit logs:
     ```sql
     REVOKE SELECT, INSERT, UPDATE ON app.roles, app.permissions, app.role_permissions,
       app.membership_roles, app.branch_access_scopes FROM nirvor_runtime;
     REVOKE SELECT, INSERT ON app.security_audit_events FROM nirvor_runtime;
     ```

3. **Archive Before Any Schema Removal:**
   - Only after written approval and verified archival export of `app.security_audit_events` (with checksum verification), schedule a separate forward migration to retire unused RBAC tables.
   - Never run `DROP TABLE app.security_audit_events` in an automated rollback script.

## Known Verification Limitations

- Live PostgreSQL/Docker execution is required to verify runtime RLS enforcement, trigger rejection of `UPDATE`/`DELETE`, and role-level `EXECUTE` grants.
- Static/unit checks validate migration ordering, RLS directive presence, and absence of hardcoded secrets only.
