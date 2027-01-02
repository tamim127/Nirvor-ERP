import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const migrationsDir = fileURLToPath(new URL('../../migrations/', import.meta.url));

const expectedTenantScopedTablesByMigration: Record<string, string[]> = {
  '0003_identity_tenant_access.sql': [
    'companies',
    'branches',
    'memberships',
    'membership_branch_access',
    'audit_events',
  ],
  '0004_phase2_rls_remediation_and_rbac.sql': [
    'roles',
    'permissions',
    'role_permissions',
    'membership_roles',
    'branch_access_scopes',
    'security_audit_events',
  ],
  '0005_core_erp_sales_inventory_crm.sql': [
    'crm_leads',
    'sales_orders',
    'sales_order_lines',
    'inventory_products',
    'inventory_stock_ledger',
  ],
  '0007_authoritative_pricing_and_core_modules.sql': [
    'purchase_orders',
    'journal_entries',
    'journal_lines',
    'employees',
    'payroll_runs',
    'projects',
    'project_tasks',
  ],
  '0009_pos_ecommerce_manufacturing.sql': [
    'pos_sales',
    'ecommerce_orders',
    'manufacturing_work_orders',
  ],
};

const secretPatterns: Array<{ name: string; regex: RegExp }> = [
  { name: 'hardcoded password assignment', regex: /\bpassword\s*[:=]\s*['"][^'"]{4,}['"]/i },
  {
    name: 'PostgreSQL connection string with credentials',
    regex: /postgres(?:ql)?:\/\/[^:\s]+:[^@\s]+@/i,
  },
  { name: 'private key block', regex: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { name: 'AWS access key id', regex: /\bAKIA[0-9A-Z]{16}\b/ },
  {
    name: 'generic secret assignment',
    regex: /\b(?:api_key|secret_key|access_token)\s*[:=]\s*['"][^'"]{8,}['"]/i,
  },
];

async function getSqlMigrations(): Promise<string[]> {
  const entries = await readdir(migrationsDir);
  return entries.filter((name) => name.endsWith('.sql')).sort();
}

test('migrations exist in strict sequential 4-digit order', async () => {
  const files = await getSqlMigrations();
  assert.ok(files.length >= 4, `Expected at least 4 SQL migrations, found ${files.length}`);

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    assert.ok(file !== undefined);
    assert.match(file, /^\d{4}_[a-z0-9_-]+\.sql$/, `Invalid migration filename: ${file}`);
    const prefix = Number.parseInt(file.slice(0, 4), 10);
    assert.equal(prefix, i + 1, `Expected migration sequence ${i + 1}, got ${prefix} in ${file}`);
  }
});

test('tenant-scoped tables enforce ENABLE and FORCE ROW LEVEL SECURITY with tenant_scope policy', async () => {
  for (const [migrationFile, tables] of Object.entries(expectedTenantScopedTablesByMigration)) {
    const sql = await readFile(join(migrationsDir, migrationFile), 'utf8');
    assert.match(sql, /ENABLE ROW LEVEL SECURITY/i, `${migrationFile} must enable RLS`);
    assert.match(sql, /FORCE ROW LEVEL SECURITY/i, `${migrationFile} must force RLS`);
    assert.match(
      sql,
      /CREATE POLICY tenant_scope/i,
      `${migrationFile} must define tenant_scope policy`,
    );
    assert.match(
      sql,
      /tenant_id\s*=\s*app\.current_tenant_id\(\)/i,
      `${migrationFile} must scope RLS policy to app.current_tenant_id()`,
    );

    for (const table of tables) {
      assert.match(
        sql,
        new RegExp(`CREATE TABLE(?: IF NOT EXISTS)? app\\.${table}\\b`, 'i'),
        `${migrationFile} must create app.${table}`,
      );
      assert.match(
        sql,
        new RegExp(`'${table}'`),
        `${migrationFile} must include '${table}' in its RLS loop`,
      );
    }
  }
});

test('migration 0004 grants EXECUTE on app.current_tenant_id() without broad ALL grants', async () => {
  const sql = await readFile(
    join(migrationsDir, '0004_phase2_rls_remediation_and_rbac.sql'),
    'utf8',
  );
  const sqlWithoutComments = sql.replace(/--[^\r\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.match(
    sqlWithoutComments,
    /GRANT EXECUTE ON FUNCTION app\.current_tenant_id\(\) TO %I/i,
    'Expected tightly-scoped GRANT EXECUTE on app.current_tenant_id()',
  );
  assert.doesNotMatch(
    sqlWithoutComments,
    /\bGRANT\s+ALL\b/i,
    'Migration 0004 must never grant broad ALL privileges',
  );
  assert.match(
    sqlWithoutComments,
    /security_audit_events_append_only/i,
    'Expected append-only trigger on app.security_audit_events',
  );
});

test('migration 0005 enforces BIGINT minor units, idempotency, least-privilege grants, and append-only stock ledger', async () => {
  const sql = await readFile(join(migrationsDir, '0005_core_erp_sales_inventory_crm.sql'), 'utf8');
  const sqlWithoutComments = sql.replace(/--[^\r\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');

  for (const column of [
    'subtotal_minor',
    'discount_minor',
    'tax_minor',
    'total_minor',
    'unit_price_minor',
    'line_total_minor',
  ]) {
    assert.match(
      sqlWithoutComments,
      new RegExp(`\\b${column}\\s+bigint\\b`, 'i'),
      `Expected ${column} to use exact BIGINT minor units`,
    );
  }

  assert.doesNotMatch(
    sqlWithoutComments,
    /\b(?:FLOAT|DOUBLE(?:\s+PRECISION)?|REAL)\b/i,
    'Migration 0005 must not use floating-point types',
  );
  assert.match(
    sqlWithoutComments,
    /inventory_stock_ledger_append_only/i,
    'Expected append-only trigger on app.inventory_stock_ledger',
  );
  assert.match(
    sqlWithoutComments,
    /BEFORE\s+UPDATE\s+OR\s+DELETE\s+ON\s+app\.inventory_stock_ledger/i,
    'Expected BEFORE UPDATE OR DELETE trigger on app.inventory_stock_ledger',
  );
  assert.match(
    sqlWithoutComments,
    /GRANT\s+SELECT,\s*INSERT\s+ON\s+app\.inventory_stock_ledger\s+TO\s+%I/i,
    'Expected SELECT, INSERT only grant on app.inventory_stock_ledger',
  );
  assert.doesNotMatch(
    sqlWithoutComments,
    /\bGRANT\s+ALL\b/i,
    'Migration 0005 must never grant broad ALL privileges',
  );
});

test('migration 0006 adds BEFORE TRUNCATE triggers, state/status CHECK constraints, and request_hash columns', async () => {
  const sql = await readFile(
    join(migrationsDir, '0006_security_hardening_triggers_and_status.sql'),
    'utf8',
  );
  const sqlWithoutComments = sql.replace(/--[^\r\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');

  // M-02: BEFORE TRUNCATE triggers on append-only tables.
  assert.match(
    sqlWithoutComments,
    /BEFORE\s+TRUNCATE\s+ON\s+app\.security_audit_events\s+FOR\s+EACH\s+STATEMENT\s+EXECUTE\s+FUNCTION\s+app\.prevent_security_audit_mutation\(\)/i,
    'Expected BEFORE TRUNCATE statement-level trigger on app.security_audit_events',
  );
  assert.match(
    sqlWithoutComments,
    /BEFORE\s+TRUNCATE\s+ON\s+app\.inventory_stock_ledger\s+FOR\s+EACH\s+STATEMENT\s+EXECUTE\s+FUNCTION\s+app\.prevent_inventory_stock_ledger_mutation\(\)/i,
    'Expected BEFORE TRUNCATE statement-level trigger on app.inventory_stock_ledger',
  );

  // M-04: Explicit CHECK constraints for crm_leads.state and sales_orders.status.
  assert.match(
    sqlWithoutComments,
    /ADD\s+CONSTRAINT\s+crm_leads_state_allowed_check\s+CHECK\s*\(\s*state\s+IN\s*\(\s*'new'\s*,\s*'qualified'\s*,\s*'disqualified'\s*,\s*'converted'\s*\)\s*\)/i,
    'Expected crm_leads_state_allowed_check constraint',
  );
  assert.match(
    sqlWithoutComments,
    /ADD\s+CONSTRAINT\s+sales_orders_status_allowed_check\s+CHECK\s*\(\s*status\s+IN\s*\(\s*'draft'\s*,\s*'confirmed'\s*,\s*'in_delivery'\s*,\s*'completed'\s*,\s*'cancelled'\s*\)\s*\)/i,
    'Expected sales_orders_status_allowed_check constraint',
  );

  // M-05: Nullable request_hash TEXT columns with 64-char hex CHECK constraint.
  for (const table of ['sales_orders', 'inventory_stock_ledger']) {
    assert.match(
      sqlWithoutComments,
      new RegExp(
        `ALTER\\s+TABLE\\s+app\\.${table}\\s+ADD\\s+COLUMN\\s+IF\\s+NOT\\s+EXISTS\\s+request_hash\\s+text\\b`,
        'i',
      ),
      `Expected idempotent request_hash TEXT column on app.${table}`,
    );
    assert.match(
      sqlWithoutComments,
      new RegExp(
        `ADD\\s+CONSTRAINT\\s+${table}_request_hash_hex64_check\\s+CHECK\\s*\\([\\s\\S]*?char_length\\(request_hash\\)\\s*=\\s*64[\\s\\S]*?request_hash\\s*~\\s*'\\^\\[0-9a-fA-F\\]\\{64\\}\\$'`,
        'i',
      ),
      `Expected 64-char hex CHECK constraint on app.${table}.request_hash`,
    );
  }
});

test('migration 0007 adds authoritative pricing, revocation actor columns, and core ERP tenant-scoped tables', async () => {
  const sql = await readFile(
    join(migrationsDir, '0007_authoritative_pricing_and_core_modules.sql'),
    'utf8',
  );
  const sqlWithoutComments = sql.replace(/--[^\r\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');

  // H-02: Authoritative pricing columns on app.inventory_products.
  assert.match(
    sqlWithoutComments,
    /ALTER\s+TABLE\s+app\.inventory_products\s+ADD\s+COLUMN\s+IF\s+NOT\s+EXISTS\s+unit_price_minor\s+bigint\s+NOT\s+NULL\s+DEFAULT\s+0/i,
  );
  assert.match(
    sqlWithoutComments,
    /ALTER\s+TABLE\s+app\.inventory_products\s+ADD\s+COLUMN\s+IF\s+NOT\s+EXISTS\s+currency\s+text\s+NOT\s+NULL\s+DEFAULT\s+'BDT'/i,
  );

  // L-03: revoked_by_user_id on membership_roles and branch_access_scopes.
  assert.match(
    sqlWithoutComments,
    /ALTER\s+TABLE\s+app\.membership_roles\s+ADD\s+COLUMN\s+IF\s+NOT\s+EXISTS\s+revoked_by_user_id\s+uuid/i,
  );
  assert.match(
    sqlWithoutComments,
    /ALTER\s+TABLE\s+app\.branch_access_scopes\s+ADD\s+COLUMN\s+IF\s+NOT\s+EXISTS\s+revoked_by_user_id\s+uuid/i,
  );

  // Exact BIGINT minor units and zero floating-point types.
  for (const column of [
    'subtotal_minor',
    'discount_minor',
    'tax_minor',
    'total_minor',
    'debit_minor',
    'credit_minor',
    'gross_minor',
    'deductions_minor',
    'net_minor',
  ]) {
    assert.match(
      sqlWithoutComments,
      new RegExp(`\\b${column}\\s+bigint\\b`, 'i'),
      `Expected ${column} to use exact BIGINT minor units`,
    );
  }
  assert.doesNotMatch(
    sqlWithoutComments,
    /\b(?:FLOAT|DOUBLE(?:\s+PRECISION)?|REAL)\b/i,
    'Migration 0007 must not use floating-point types',
  );

  // Double-entry one-sided debit/credit check on app.journal_lines.
  assert.match(
    sqlWithoutComments,
    /debit_minor\s*>\s*0\s+AND\s+credit_minor\s*=\s*0[\s\S]*credit_minor\s*>\s*0\s+AND\s+debit_minor\s*=\s*0/i,
  );

  // Least privilege: REVOKE ALL FROM PUBLIC and no GRANT ALL.
  assert.match(sqlWithoutComments, /REVOKE\s+ALL\s+ON\s+app\.purchase_orders/i);
  assert.doesNotMatch(
    sqlWithoutComments,
    /\bGRANT\s+ALL\b/i,
    'Migration 0007 must never grant broad ALL privileges',
  );
});

test('migration 0008 adds revision column and in_review status to app.project_tasks', async () => {
  const sql = await readFile(
    join(migrationsDir, '0008_project_tasks_revision_and_status.sql'),
    'utf8',
  );
  const sqlWithoutComments = sql.replace(/--[^\r\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');

  assert.match(
    sqlWithoutComments,
    /ALTER\s+TABLE\s+app\.project_tasks\s+ADD\s+COLUMN\s+IF\s+NOT\s+EXISTS\s+revision\s+integer\s+NOT\s+NULL\s+DEFAULT\s+1/i,
  );
  assert.match(sqlWithoutComments, /project_tasks_revision_positive_check/i);
  assert.match(sqlWithoutComments, /project_tasks_status_allowed_check/i);
  assert.match(sqlWithoutComments, /'in_review'/i);
});

test('migration 0009 adds POS, ecommerce, and manufacturing tenant-scoped tables with strict constraints and least-privilege grants', async () => {
  const sql = await readFile(join(migrationsDir, '0009_pos_ecommerce_manufacturing.sql'), 'utf8');
  const sqlWithoutComments = sql.replace(/--[^\r\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');

  // Exact BIGINT minor units and zero floating-point types.
  const totalMinorMatches = sqlWithoutComments.match(
    /\btotal_minor\s+bigint\s+NOT\s+NULL\s+CHECK\s*\(\s*total_minor\s*>=\s*0\s*\)/gi,
  );
  assert.equal(
    totalMinorMatches?.length,
    2,
    'Expected exact BIGINT total_minor >= 0 on pos_sales and ecommerce_orders',
  );
  assert.doesNotMatch(
    sqlWithoutComments,
    /\b(?:FLOAT|DOUBLE(?:\s+PRECISION)?|REAL)\b/i,
    'Migration 0009 must not use floating-point types',
  );

  // Composite PKs, FKs, and command_id + 64-char hex request_hash.
  const pkMatches = sqlWithoutComments.match(/PRIMARY\s+KEY\s*\(\s*tenant_id\s*,\s*id\s*\)/gi);
  assert.equal(pkMatches?.length, 3, 'Expected composite (tenant_id, id) PK on all 3 tables');
  const commandUniqueMatches = sqlWithoutComments.match(
    /UNIQUE\s*\(\s*tenant_id\s*,\s*command_id\s*\)/gi,
  );
  assert.equal(
    commandUniqueMatches?.length,
    3,
    'Expected UNIQUE (tenant_id, command_id) on all 3 tables',
  );
  const hashCheckMatches = sqlWithoutComments.match(
    /char_length\(request_hash\)\s*=\s*64\s+AND\s+request_hash\s*~\s*'\^\[0-9a-fA-F\]\{64\}\$'/gi,
  );
  assert.equal(
    hashCheckMatches?.length,
    3,
    'Expected 64-char hex request_hash check on all 3 tables',
  );

  const branchFkMatches = sqlWithoutComments.match(
    /FOREIGN\s+KEY\s*\(\s*tenant_id\s*,\s*branch_id\s*\)\s+REFERENCES\s+app\.branches\(\s*tenant_id\s*,\s*id\s*\)\s+ON\s+DELETE\s+RESTRICT/gi,
  );
  assert.equal(branchFkMatches?.length, 3, 'Expected composite FK to app.branches on all 3 tables');
  assert.match(
    sqlWithoutComments,
    /FOREIGN\s+KEY\s*\(\s*tenant_id\s*,\s*product_id\s*\)\s+REFERENCES\s+app\.inventory_products\(\s*tenant_id\s*,\s*id\s*\)\s+ON\s+DELETE\s+RESTRICT/i,
    'Expected composite FK to app.inventory_products on manufacturing_work_orders',
  );

  // Allowlist checks for payment_method, channel, and status on all 3 tables.
  assert.match(
    sqlWithoutComments,
    /payment_method\s+IN\s*\(\s*'cash'\s*,\s*'card'\s*,\s*'bkash'\s*,\s*'nagad'\s*,\s*'bank'\s*\)/i,
  );
  assert.match(
    sqlWithoutComments,
    /status\s+IN\s*\(\s*'completed'\s*,\s*'voided'\s*,\s*'refunded'\s*\)/i,
  );
  assert.match(
    sqlWithoutComments,
    /channel\s+IN\s*\(\s*'web'\s*,\s*'facebook'\s*,\s*'marketplace'\s*\)/i,
  );
  assert.match(
    sqlWithoutComments,
    /status\s+IN\s*\(\s*'pending'\s*,\s*'confirmed'\s*,\s*'packed'\s*,\s*'shipped'\s*,\s*'delivered'\s*,\s*'returned'\s*,\s*'canceled'\s*\)/i,
  );
  assert.match(
    sqlWithoutComments,
    /target_quantity\s+integer\s+NOT\s+NULL\s+CHECK\s*\(\s*target_quantity\s*>\s*0\s*\)/i,
  );
  assert.match(sqlWithoutComments, /due_date\s+date\s+NOT\s+NULL/i);
  assert.match(
    sqlWithoutComments,
    /revision\s+integer\s+NOT\s+NULL\s+DEFAULT\s+1\s+CHECK\s*\(\s*revision\s*>=\s*1\s*\)/i,
  );
  assert.match(
    sqlWithoutComments,
    /status\s+IN\s*\(\s*'planned'\s*,\s*'in_progress'\s*,\s*'completed'\s*,\s*'canceled'\s*\)/i,
  );

  // Least-privilege grants and REVOKE ALL FROM PUBLIC.
  assert.match(
    sqlWithoutComments,
    /REVOKE\s+ALL\s+ON\s+app\.pos_sales\s*,\s*app\.ecommerce_orders\s*,\s*app\.manufacturing_work_orders\s+FROM\s+PUBLIC/i,
  );
  assert.match(
    sqlWithoutComments,
    /GRANT\s+SELECT,\s*INSERT,\s*UPDATE\s+ON\s+app\.pos_sales\s*,\s*app\.ecommerce_orders\s*,\s*app\.manufacturing_work_orders\s+TO\s+%I/i,
  );
  assert.doesNotMatch(
    sqlWithoutComments,
    /\bGRANT\s+ALL\b/i,
    'Migration 0009 must never grant broad ALL privileges',
  );
});

test('migrations contain zero hardcoded secrets', async () => {
  const files = await getSqlMigrations();
  for (const file of files) {
    const sql = await readFile(join(migrationsDir, file), 'utf8');
    for (const pattern of secretPatterns) {
      assert.doesNotMatch(sql, pattern.regex, `Detected ${pattern.name} in ${file}`);
    }
  }
});
