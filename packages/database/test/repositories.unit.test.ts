import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { AuthorizedRequestContext, SalesOrderCreateRequest } from '@nirvor/contracts';
import type { Pool, PoolClient, QueryResult } from 'pg';
import {
  RepositoryConflictError,
  appendInventoryAdjustment,
  createEcommerceOrderRecord,
  createEmployeeRecord,
  createJournalEntryRecord,
  createPayrollRunRecord,
  createPosSaleRecord,
  createPurchaseOrderRecord,
  createSalesOrderRecord,
  createWorkOrderRecord,
  listCrmLeads,
  listEmployees,
  listInventoryProducts,
  listJournalEntries,
  listPayrollRuns,
  listProjectTasks,
  listPurchaseOrders,
  listSalesOrders,
  resolveTenantPermissions,
  transitionCrmLeadRecord,
  transitionProjectTaskRecord,
} from '../src/index.js';

interface RecordedQuery {
  readonly text: string;
  readonly values: readonly unknown[];
}

interface FakePoolState {
  readonly queries: RecordedQuery[];
  released: boolean;
  discarded: boolean | Error | undefined;
}

type QueryHandler = (
  text: string,
  values: readonly unknown[],
) => Promise<{ rows: Record<string, unknown>[]; rowCount: number }>;

function createFakePool(handler?: QueryHandler): { pool: Pool; state: FakePoolState } {
  const state: FakePoolState = {
    queries: [],
    released: false,
    discarded: undefined,
  };

  const client = {
    async query(text: string, values: readonly unknown[] = []): Promise<QueryResult> {
      state.queries.push({ text, values });
      if (handler) {
        const res = await handler(text, values);
        return {
          rows: res.rows,
          rowCount: res.rowCount,
          command: '',
          oid: 0,
          fields: [],
        };
      }
      return {
        rows: [],
        rowCount: 0,
        command: '',
        oid: 0,
        fields: [],
      };
    },
    release(err?: boolean | Error): void {
      state.released = true;
      state.discarded = err;
    },
  } as unknown as PoolClient;

  const pool = {
    async connect(): Promise<PoolClient> {
      return client;
    },
  } as unknown as Pool;

  return { pool, state };
}

const sampleContext: AuthorizedRequestContext = {
  tenantId: '11111111-1111-4111-8111-111111111111',
  branchId: '22222222-2222-4222-8222-222222222222',
  userId: '33333333-3333-4333-8333-333333333333',
  permissions: new Set(),
};

const catalogRows = [
  {
    id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    sku: 'prod_0001',
    unit_price_minor: 1250,
    currency: 'BDT',
  },
  {
    id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
    sku: 'prod_0002',
    unit_price_minor: 505,
    currency: 'BDT',
  },
];

test('resolveTenantPermissions returns [] by default when no rows match', async () => {
  const { pool, state } = createFakePool();
  const permissions = await resolveTenantPermissions(pool, sampleContext);

  assert.deepEqual(permissions, []);
  assert.equal(state.released, true);
  assert.equal(state.discarded, false);
  assert.equal(state.queries[0]?.text, 'BEGIN');
  assert.equal(state.queries[1]?.text, "SELECT set_config('app.tenant_id', $1, true)");
  assert.deepEqual(state.queries[1]?.values, [sampleContext.tenantId]);
  assert.match(state.queries[2]?.text ?? '', /FROM app\.membership_roles mr/);
  assert.match(state.queries[2]?.text ?? '', /JOIN app\.role_permissions rp/);
  assert.match(state.queries[2]?.text ?? '', /JOIN app\.permissions p/);
  assert.match(state.queries[2]?.text ?? '', /r\.status = 'active'/);
  assert.match(state.queries[2]?.text ?? '', /mr\.revoked_at IS NULL/);
  assert.deepEqual(state.queries[2]?.values, [sampleContext.tenantId, sampleContext.userId]);
  assert.equal(state.queries[3]?.text, 'COMMIT');
});

test('resolveTenantPermissions returns only known PermissionCode values', async () => {
  const { pool } = createFakePool(async (text) => {
    if (text.includes('app.membership_roles')) {
      return {
        rows: [
          { code: 'sales.order.create' },
          { code: 'unknown.legacy.permission' },
          { code: 'inventory.stock.adjust' },
        ],
        rowCount: 3,
      };
    }
    return { rows: [], rowCount: 0 };
  });

  const permissions = await resolveTenantPermissions(pool, sampleContext);
  assert.deepEqual(permissions, ['sales.order.create', 'inventory.stock.adjust']);
});

test('createSalesOrderRecord validates authoritative catalog pricing, stores request_hash, and inserts lines in one transaction', async () => {
  const { pool, state } = createFakePool(async (text, values) => {
    if (text.includes('FROM app.inventory_products')) {
      return { rows: catalogRows, rowCount: catalogRows.length };
    }
    if (text.includes('INSERT INTO app.sales_orders')) {
      return { rows: [{ id: values[0] }], rowCount: 1 };
    }
    return { rows: [], rowCount: 1 };
  });

  const request: SalesOrderCreateRequest = {
    commandId: 'cmd_order_0001',
    customerId: 'cust_0001',
    currency: 'BDT',
    lines: [
      { productId: 'prod_0001', quantity: 3, unitPriceMinor: 1250 },
      { productId: 'prod_0002', quantity: 2, unitPriceMinor: 505 },
    ],
  };

  const result = await createSalesOrderRecord(pool, sampleContext, request);

  assert.equal(result.commandId, 'cmd_order_0001');
  assert.equal(result.currency, 'BDT');
  assert.equal(result.subtotalMinor, 4760);
  assert.equal(result.discountMinor, 0);
  assert.equal(result.taxMinor, 0);
  assert.equal(result.totalMinor, 4760);
  assert.equal(result.lineCount, 2);

  assert.equal(state.queries[0]?.text, 'BEGIN');
  assert.equal(state.queries[1]?.text, "SELECT set_config('app.tenant_id', $1, true)");
  assert.deepEqual(state.queries[1]?.values, [sampleContext.tenantId]);
  assert.match(state.queries[2]?.text ?? '', /FROM app\.inventory_products/);

  const headerQuery = state.queries[3];
  assert.match(headerQuery?.text ?? '', /INSERT INTO app\.sales_orders/);
  assert.equal(headerQuery?.values[1], sampleContext.tenantId);
  assert.equal(headerQuery?.values[2], sampleContext.branchId);
  assert.equal(headerQuery?.values[3], 'cust_0001');
  assert.equal(headerQuery?.values[4], 'cmd_order_0001');
  assert.match(String(headerQuery?.values[5]), /^[0-9a-f]{64}$/);
  assert.equal(headerQuery?.values[6], 'BDT');
  assert.equal(headerQuery?.values[7], 4760);
  assert.equal(headerQuery?.values[8], 0);
  assert.equal(headerQuery?.values[9], 0);
  assert.equal(headerQuery?.values[10], 4760);

  const line1 = state.queries[4];
  assert.match(line1?.text ?? '', /INSERT INTO app\.sales_order_lines/);
  assert.equal(line1?.values[1], sampleContext.tenantId);
  assert.equal(line1?.values[2], result.orderId);
  assert.equal(line1?.values[3], 'prod_0001');
  assert.equal(line1?.values[4], 3);
  assert.equal(line1?.values[5], 1250);
  assert.equal(line1?.values[6], 3750);

  const line2 = state.queries[5];
  assert.match(line2?.text ?? '', /INSERT INTO app\.sales_order_lines/);
  assert.equal(line2?.values[1], sampleContext.tenantId);
  assert.equal(line2?.values[2], result.orderId);
  assert.equal(line2?.values[3], 'prod_0002');
  assert.equal(line2?.values[4], 2);
  assert.equal(line2?.values[5], 505);
  assert.equal(line2?.values[6], 1010);

  assert.equal(state.queries[6]?.text, 'COMMIT');
  assert.equal(state.released, true);
  assert.equal(state.discarded, false);
});

test('createSalesOrderRecord rejects client unit price mismatch with RepositoryConflictError (409)', async () => {
  const { pool, state } = createFakePool(async (text) => {
    if (text.includes('FROM app.inventory_products')) {
      return { rows: catalogRows, rowCount: catalogRows.length };
    }
    return { rows: [], rowCount: 0 };
  });

  await assert.rejects(
    createSalesOrderRecord(pool, sampleContext, {
      commandId: 'cmd_order_price_tamper',
      customerId: 'cust_0001',
      currency: 'BDT',
      lines: [{ productId: 'prod_0001', quantity: 2, unitPriceMinor: 1 }],
    }),
    (err: unknown) =>
      err instanceof RepositoryConflictError &&
      err.statusCode === 409 &&
      /mismatch/i.test(err.message),
  );

  assert.equal(state.queries.at(-1)?.text, 'ROLLBACK');
  assert.equal(state.released, true);
});

test('createSalesOrderRecord rejects missing catalog product and rolls back', async () => {
  const { pool, state } = createFakePool(async (text) => {
    if (text.includes('FROM app.inventory_products')) {
      return { rows: [], rowCount: 0 };
    }
    return { rows: [], rowCount: 0 };
  });

  await assert.rejects(
    createSalesOrderRecord(pool, sampleContext, {
      commandId: 'cmd_order_missing_prod',
      customerId: 'cust_0001',
      currency: 'BDT',
      lines: [{ productId: 'prod_missing', quantity: 1, unitPriceMinor: 100 }],
    }),
    /not found or inactive/i,
  );

  assert.equal(state.queries.at(-1)?.text, 'ROLLBACK');
});

test('createSalesOrderRecord throws RepositoryConflictError (409) when duplicate command_id has different request_hash', async () => {
  const { pool, state } = createFakePool(async (text) => {
    if (text.includes('FROM app.inventory_products')) {
      return { rows: catalogRows, rowCount: catalogRows.length };
    }
    if (text.includes('INSERT INTO app.sales_orders')) {
      return { rows: [], rowCount: 0 };
    }
    if (text.includes('FROM app.sales_orders')) {
      return {
        rows: [
          {
            id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
            command_id: 'cmd_order_replay_conflict',
            currency_code: 'BDT',
            subtotal_minor: 1250,
            discount_minor: 0,
            tax_minor: 0,
            total_minor: 1250,
            request_hash: '0'.repeat(64),
          },
        ],
        rowCount: 1,
      };
    }
    return { rows: [], rowCount: 0 };
  });

  await assert.rejects(
    createSalesOrderRecord(pool, sampleContext, {
      commandId: 'cmd_order_replay_conflict',
      customerId: 'cust_0001',
      currency: 'BDT',
      lines: [{ productId: 'prod_0001', quantity: 1, unitPriceMinor: 1250 }],
    }),
    (err: unknown) =>
      err instanceof RepositoryConflictError &&
      err.statusCode === 409 &&
      /different/i.test(err.message),
  );

  assert.equal(state.queries.at(-1)?.text, 'ROLLBACK');
});

test('createSalesOrderRecord rolls back transaction when line insert fails', async () => {
  const { pool, state } = createFakePool(async (text, values) => {
    if (text.includes('FROM app.inventory_products')) {
      return { rows: catalogRows, rowCount: catalogRows.length };
    }
    if (text.includes('INSERT INTO app.sales_orders')) {
      return { rows: [{ id: values[0] }], rowCount: 1 };
    }
    if (text.includes('app.sales_order_lines')) {
      throw new Error('simulated line insert failure');
    }
    return { rows: [], rowCount: 1 };
  });

  await assert.rejects(
    createSalesOrderRecord(pool, sampleContext, {
      commandId: 'cmd_order_fail',
      customerId: 'cust_0001',
      currency: 'BDT',
      lines: [{ productId: 'prod_0001', quantity: 1, unitPriceMinor: 1250 }],
    }),
    /simulated line insert failure/,
  );

  assert.equal(state.queries[0]?.text, 'BEGIN');
  assert.equal(state.queries[1]?.text, "SELECT set_config('app.tenant_id', $1, true)");
  assert.match(state.queries[2]?.text ?? '', /FROM app\.inventory_products/);
  assert.match(state.queries[3]?.text ?? '', /INSERT INTO app\.sales_orders/);
  assert.match(state.queries[4]?.text ?? '', /INSERT INTO app\.sales_order_lines/);
  assert.equal(state.queries[5]?.text, 'ROLLBACK');
  assert.equal(state.released, true);
});

test('createSalesOrderRecord rejects untrusted client-supplied total fields', async () => {
  const { pool, state } = createFakePool();
  const untrustedRequest = {
    commandId: 'cmd_order_tampered',
    customerId: 'cust_0001',
    currency: 'BDT',
    totalMinor: 1,
    lines: [{ productId: 'prod_0001', quantity: 2, unitPriceMinor: 500 }],
  } as unknown as SalesOrderCreateRequest;

  await assert.rejects(createSalesOrderRecord(pool, sampleContext, untrustedRequest));
  assert.equal(state.queries.length, 0);
});

test('appendInventoryAdjustment inserts non-zero delta_quantity, reason_code, and request_hash under RLS', async () => {
  const { pool, state } = createFakePool(async (text, values) => {
    if (text.includes('INSERT INTO app.inventory_stock_ledger')) {
      return { rows: [{ id: values[0] }], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  });

  const result = await appendInventoryAdjustment(pool, sampleContext, {
    commandId: 'cmd_adj_0001',
    productId: '44444444-4444-4444-8444-444444444444',
    warehouseId: 'wh_main_01',
    deltaQuantity: -5,
    reasonCode: 'stock_shrinkage',
  });

  assert.equal(result.deltaQuantity, -5);
  assert.match(result.ledgerEntryId, /^[0-9a-f-]{36}$/);

  assert.equal(state.queries[0]?.text, 'BEGIN');
  assert.equal(state.queries[1]?.text, "SELECT set_config('app.tenant_id', $1, true)");
  assert.deepEqual(state.queries[1]?.values, [sampleContext.tenantId]);

  const insertQuery = state.queries[2];
  assert.match(insertQuery?.text ?? '', /INSERT INTO app\.inventory_stock_ledger/);
  assert.equal(insertQuery?.values[0], result.ledgerEntryId);
  assert.equal(insertQuery?.values[1], sampleContext.tenantId);
  assert.equal(insertQuery?.values[2], sampleContext.branchId);
  assert.equal(insertQuery?.values[3], '44444444-4444-4444-8444-444444444444');
  assert.equal(insertQuery?.values[4], 'wh_main_01');
  assert.equal(insertQuery?.values[5], 'cmd_adj_0001');
  assert.match(String(insertQuery?.values[6]), /^[0-9a-f]{64}$/);
  assert.equal(insertQuery?.values[7], -5);
  assert.equal(insertQuery?.values[8], 'stock_shrinkage');
  assert.equal(insertQuery?.values[9], sampleContext.userId);
  assert.equal(state.queries[3]?.text, 'COMMIT');
  assert.equal(state.released, true);
});

test('appendInventoryAdjustment throws RepositoryConflictError (409) when duplicate command_id has different request_hash', async () => {
  const { pool, state } = createFakePool(async (text) => {
    if (text.includes('INSERT INTO app.inventory_stock_ledger')) {
      return { rows: [], rowCount: 0 };
    }
    if (text.includes('FROM app.inventory_stock_ledger')) {
      return {
        rows: [
          {
            id: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
            delta_quantity: 10,
            request_hash: 'f'.repeat(64),
          },
        ],
        rowCount: 1,
      };
    }
    return { rows: [], rowCount: 0 };
  });

  await assert.rejects(
    appendInventoryAdjustment(pool, sampleContext, {
      commandId: 'cmd_adj_replay_conflict',
      productId: '44444444-4444-4444-8444-444444444444',
      warehouseId: 'wh_main_01',
      deltaQuantity: -5,
      reasonCode: 'stock_shrinkage',
    }),
    (err: unknown) =>
      err instanceof RepositoryConflictError &&
      err.statusCode === 409 &&
      /different/i.test(err.message),
  );

  assert.equal(state.queries.at(-1)?.text, 'ROLLBACK');
});

test('appendInventoryAdjustment rejects zero deltaQuantity before opening transaction', async () => {
  const { pool, state } = createFakePool();
  await assert.rejects(
    appendInventoryAdjustment(pool, sampleContext, {
      commandId: 'cmd_adj_zero',
      productId: '44444444-4444-4444-8444-444444444444',
      warehouseId: 'wh_main_01',
      deltaQuantity: 0,
      reasonCode: 'stock_correction',
    }),
  );
  assert.equal(state.queries.length, 0);
});

test('transitionCrmLeadRecord updates state and increments revision under RLS', async () => {
  const { pool, state } = createFakePool(async (text) => {
    if (text.includes('UPDATE app.crm_leads')) {
      return {
        rows: [
          {
            id: '55555555-5555-4555-8555-555555555555',
            state: 'qualified',
            revision: 2,
          },
        ],
        rowCount: 1,
      };
    }
    return { rows: [], rowCount: 0 };
  });

  const result = await transitionCrmLeadRecord(pool, sampleContext, {
    leadId: '55555555-5555-4555-8555-555555555555',
    commandId: 'cmd_lead_0001',
    expectedRevision: 1,
    toState: 'qualified',
    reasonCode: 'bant_verified',
  });

  assert.deepEqual(result, {
    leadId: '55555555-5555-4555-8555-555555555555',
    state: 'qualified',
    revision: 2,
  });
  assert.equal(state.queries[0]?.text, 'BEGIN');
  assert.equal(state.queries[1]?.text, "SELECT set_config('app.tenant_id', $1, true)");
  assert.match(state.queries[2]?.text ?? '', /UPDATE app\.crm_leads/);
  assert.deepEqual(state.queries[2]?.values, [
    sampleContext.tenantId,
    '55555555-5555-4555-8555-555555555555',
    'qualified',
    'bant_verified',
    null,
    1,
  ]);
  assert.equal(state.queries[3]?.text, 'COMMIT');
});

test('transitionCrmLeadRecord throws RepositoryConflictError (409) on expectedRevision mismatch', async () => {
  const { pool, state } = createFakePool(async () => ({ rows: [], rowCount: 0 }));

  await assert.rejects(
    transitionCrmLeadRecord(pool, sampleContext, {
      leadId: '55555555-5555-4555-8555-555555555555',
      commandId: 'cmd_lead_stale',
      expectedRevision: 99,
      toState: 'qualified',
    }),
    (err: unknown) =>
      err instanceof RepositoryConflictError &&
      err.statusCode === 409 &&
      /revision/i.test(err.message),
  );

  assert.equal(state.queries.at(-1)?.text, 'ROLLBACK');
});

test('createPurchaseOrderRecord computes exact BigInt totals and stores request_hash under RLS', async () => {
  const { pool, state } = createFakePool(async (text, values) => {
    if (text.includes('INSERT INTO app.purchase_orders')) {
      return { rows: [{ id: values[0], status: 'draft', revision: 1 }], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  });

  const result = await createPurchaseOrderRecord(pool, sampleContext, {
    commandId: 'cmd_po_0001',
    supplierId: 'sup_0001',
    currency: 'BDT',
    lines: [
      { productId: 'prod_0001', quantity: 4, unitCostMinor: 1500 },
      { productId: 'prod_0002', quantity: 3, unitCostMinor: 205 },
    ],
  });

  assert.equal(result.commandId, 'cmd_po_0001');
  assert.equal(result.currency, 'BDT');
  assert.equal(result.subtotalMinor, 6615);
  assert.equal(result.discountMinor, 0);
  assert.equal(result.taxMinor, 0);
  assert.equal(result.totalMinor, 6615);
  assert.equal(result.status, 'draft');
  assert.equal(result.revision, 1);
  assert.equal(result.lineCount, 2);

  assert.equal(state.queries[0]?.text, 'BEGIN');
  assert.equal(state.queries[1]?.text, "SELECT set_config('app.tenant_id', $1, true)");
  const insertQuery = state.queries[2];
  assert.match(insertQuery?.text ?? '', /INSERT INTO app\.purchase_orders/);
  assert.equal(insertQuery?.values[1], sampleContext.tenantId);
  assert.equal(insertQuery?.values[2], sampleContext.branchId);
  assert.equal(insertQuery?.values[3], 'sup_0001');
  assert.equal(insertQuery?.values[4], 'cmd_po_0001');
  assert.match(String(insertQuery?.values[5]), /^[0-9a-f]{64}$/);
  assert.equal(insertQuery?.values[6], 'BDT');
  assert.equal(insertQuery?.values[7], 6615);
  assert.equal(insertQuery?.values[8], 0);
  assert.equal(insertQuery?.values[9], 0);
  assert.equal(insertQuery?.values[10], 6615);
  assert.equal(state.queries[3]?.text, 'COMMIT');
});

test('createPurchaseOrderRecord throws RepositoryConflictError (409) when duplicate command_id has different request_hash', async () => {
  const { pool, state } = createFakePool(async (text) => {
    if (text.includes('INSERT INTO app.purchase_orders')) {
      return { rows: [], rowCount: 0 };
    }
    if (text.includes('FROM app.purchase_orders')) {
      return {
        rows: [
          {
            id: '66666666-6666-4666-8666-666666666666',
            command_id: 'cmd_po_conflict',
            currency_code: 'BDT',
            subtotal_minor: 5000,
            discount_minor: 0,
            tax_minor: 0,
            total_minor: 5000,
            status: 'draft',
            revision: 1,
            request_hash: 'a'.repeat(64),
          },
        ],
        rowCount: 1,
      };
    }
    return { rows: [], rowCount: 0 };
  });

  await assert.rejects(
    createPurchaseOrderRecord(pool, sampleContext, {
      commandId: 'cmd_po_conflict',
      supplierId: 'sup_0001',
      currency: 'BDT',
      lines: [{ productId: 'prod_0001', quantity: 2, unitCostMinor: 1500 }],
    }),
    (err: unknown) =>
      err instanceof RepositoryConflictError &&
      err.statusCode === 409 &&
      /different/i.test(err.message),
  );

  assert.equal(state.queries.at(-1)?.text, 'ROLLBACK');
});

test('createJournalEntryRecord inserts balanced header and lines in one transaction under RLS', async () => {
  const { pool, state } = createFakePool(async (text, values) => {
    if (text.includes('INSERT INTO app.journal_entries')) {
      return { rows: [{ id: values[0], status: 'draft' }], rowCount: 1 };
    }
    return { rows: [], rowCount: 1 };
  });

  const result = await createJournalEntryRecord(pool, sampleContext, {
    commandId: 'cmd_je_0001',
    postingDate: '2026-03-31',
    reference: 'INV-2026-0001',
    currency: 'BDT',
    description: 'Cash sale posting',
    lines: [
      { accountCode: '1010', debitMinor: 5000, creditMinor: 0, memo: 'Cash in hand' },
      { accountCode: '4010', debitMinor: 0, creditMinor: 5000, memo: 'Sales revenue' },
    ],
  });

  assert.equal(result.commandId, 'cmd_je_0001');
  assert.equal(result.referenceCode, 'INV-2026-0001');
  assert.equal(result.postingDate, '2026-03-31');
  assert.equal(result.currency, 'BDT');
  assert.equal(result.totalDebitMinor, 5000);
  assert.equal(result.totalCreditMinor, 5000);
  assert.equal(result.lineCount, 2);
  assert.equal(result.status, 'draft');

  assert.equal(state.queries[0]?.text, 'BEGIN');
  assert.equal(state.queries[1]?.text, "SELECT set_config('app.tenant_id', $1, true)");
  const headerQuery = state.queries[2];
  assert.match(headerQuery?.text ?? '', /INSERT INTO app\.journal_entries/);
  assert.equal(headerQuery?.values[1], sampleContext.tenantId);
  assert.equal(headerQuery?.values[2], sampleContext.branchId);
  assert.equal(headerQuery?.values[3], 'cmd_je_0001');
  assert.match(String(headerQuery?.values[4]), /^[0-9a-f]{64}$/);
  assert.equal(headerQuery?.values[5], 'INV-2026-0001');
  assert.equal(headerQuery?.values[6], '2026-03-31');
  assert.equal(headerQuery?.values[7], 'BDT');
  assert.equal(headerQuery?.values[8], 'Cash sale posting');
  assert.equal(headerQuery?.values[9], sampleContext.userId);
  assert.match(state.queries[3]?.text ?? '', /INSERT INTO app\.journal_lines/);
  assert.match(state.queries[4]?.text ?? '', /INSERT INTO app\.journal_lines/);
  assert.equal(state.queries[5]?.text, 'COMMIT');
});

test('createJournalEntryRecord throws RepositoryConflictError (409) when duplicate command_id has different request_hash', async () => {
  const { pool, state } = createFakePool(async (text) => {
    if (text.includes('INSERT INTO app.journal_entries')) {
      return { rows: [], rowCount: 0 };
    }
    if (text.includes('FROM app.journal_entries')) {
      return {
        rows: [
          {
            id: '77777777-7777-4777-8777-777777777777',
            command_id: 'cmd_je_conflict',
            reference_code: 'REF-0001',
            entry_date: '2026-03-31',
            currency_code: 'BDT',
            status: 'draft',
            request_hash: 'b'.repeat(64),
          },
        ],
        rowCount: 1,
      };
    }
    return { rows: [], rowCount: 0 };
  });

  await assert.rejects(
    createJournalEntryRecord(pool, sampleContext, {
      commandId: 'cmd_je_conflict',
      postingDate: '2026-03-31',
      currency: 'BDT',
      lines: [
        { accountCode: '1010', debitMinor: 1000, creditMinor: 0 },
        { accountCode: '4010', debitMinor: 0, creditMinor: 1000 },
      ],
    }),
    (err: unknown) =>
      err instanceof RepositoryConflictError &&
      err.statusCode === 409 &&
      /different/i.test(err.message),
  );

  assert.equal(state.queries.at(-1)?.text, 'ROLLBACK');
});

test('createJournalEntryRecord rolls back transaction when a journal line insert fails', async () => {
  const { pool, state } = createFakePool(async (text, values) => {
    if (text.includes('INSERT INTO app.journal_entries')) {
      return { rows: [{ id: values[0], status: 'draft' }], rowCount: 1 };
    }
    if (text.includes('INSERT INTO app.journal_lines')) {
      throw new Error('simulated journal line insert failure');
    }
    return { rows: [], rowCount: 1 };
  });

  await assert.rejects(
    createJournalEntryRecord(pool, sampleContext, {
      commandId: 'cmd_je_fail',
      postingDate: '2026-03-31',
      currency: 'BDT',
      lines: [
        { accountCode: '1010', debitMinor: 2500, creditMinor: 0 },
        { accountCode: '4010', debitMinor: 0, creditMinor: 2500 },
      ],
    }),
    /simulated journal line insert failure/,
  );

  assert.equal(state.queries[0]?.text, 'BEGIN');
  assert.match(state.queries[2]?.text ?? '', /INSERT INTO app\.journal_entries/);
  assert.match(state.queries[3]?.text ?? '', /INSERT INTO app\.journal_lines/);
  assert.equal(state.queries[4]?.text, 'ROLLBACK');
  assert.equal(state.released, true);
});

test('createJournalEntryRecord rejects unbalanced journal entry before opening transaction', async () => {
  const { pool, state } = createFakePool();
  await assert.rejects(
    createJournalEntryRecord(pool, sampleContext, {
      commandId: 'cmd_je_unbalanced',
      postingDate: '2026-03-31',
      currency: 'BDT',
      lines: [
        { accountCode: '1010', debitMinor: 2500, creditMinor: 0 },
        { accountCode: '4010', debitMinor: 0, creditMinor: 2499 },
      ],
    }),
    /balanced/i,
  );
  assert.equal(state.queries.length, 0);
});

test('createEmployeeRecord stores opaque contact_ref only under RLS', async () => {
  const { pool, state } = createFakePool(async (text, values) => {
    if (text.includes('INSERT INTO app.employees')) {
      return { rows: [{ id: values[0], status: 'active' }], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  });

  const result = await createEmployeeRecord(pool, sampleContext, {
    commandId: 'cmd_emp_0001',
    employeeCode: 'EMP-0001',
    contactRef: 'cnt_opaque_0001',
    departmentCode: 'eng',
    designationCode: 'senior_dev',
    branchId: sampleContext.branchId,
    joinedDate: '2026-01-15',
  });

  assert.equal(result.employeeCode, 'EMP-0001');
  assert.equal(result.branchId, sampleContext.branchId);
  assert.equal(result.contactRef, 'cnt_opaque_0001');
  assert.equal(result.hiredOn, '2026-01-15');
  assert.equal(result.status, 'active');

  const insertQuery = state.queries[2];
  assert.match(insertQuery?.text ?? '', /INSERT INTO app\.employees/);
  assert.deepEqual(insertQuery?.values, [
    result.employeeId,
    sampleContext.tenantId,
    sampleContext.branchId,
    'EMP-0001',
    'cnt_opaque_0001',
    '2026-01-15',
  ]);
  assert.equal(state.queries[3]?.text, 'COMMIT');
});

test('createEmployeeRecord rejects branch mismatch with RepositoryConflictError (409)', async () => {
  const { pool, state } = createFakePool();
  await assert.rejects(
    createEmployeeRecord(pool, sampleContext, {
      commandId: 'cmd_emp_branch_mismatch',
      employeeCode: 'EMP-0002',
      contactRef: 'cnt_opaque_0002',
      departmentCode: 'ops',
      designationCode: 'analyst',
      branchId: '99999999-9999-4999-8999-999999999999',
      joinedDate: '2026-01-15',
    }),
    (err: unknown) => err instanceof RepositoryConflictError && err.statusCode === 409,
  );
  assert.equal(state.queries.length, 0);
});

test('createPayrollRunRecord computes exact calendar period bounds and stores request_hash under RLS', async () => {
  const { pool, state } = createFakePool(async (text, values) => {
    if (text.includes('INSERT INTO app.payroll_runs')) {
      return { rows: [{ id: values[0], status: 'draft' }], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  });

  const result = await createPayrollRunRecord(pool, sampleContext, {
    commandId: 'cmd_pay_2024_02',
    period: '2024-02',
    currency: 'BDT',
    grossMinor: 500000,
    deductionMinor: 75000,
    netMinor: 425000,
    employeeCount: 10,
  });

  assert.equal(result.periodStart, '2024-02-01');
  assert.equal(result.periodEnd, '2024-02-29');
  assert.equal(result.grossMinor, 500000);
  assert.equal(result.deductionsMinor, 75000);
  assert.equal(result.netMinor, 425000);
  assert.equal(result.status, 'draft');

  const insertQuery = state.queries[2];
  assert.match(insertQuery?.text ?? '', /INSERT INTO app\.payroll_runs/);
  assert.equal(insertQuery?.values[1], sampleContext.tenantId);
  assert.equal(insertQuery?.values[2], sampleContext.branchId);
  assert.equal(insertQuery?.values[3], 'cmd_pay_2024_02');
  assert.match(String(insertQuery?.values[4]), /^[0-9a-f]{64}$/);
  assert.equal(insertQuery?.values[5], 'BDT');
  assert.equal(insertQuery?.values[6], '2024-02-01');
  assert.equal(insertQuery?.values[7], '2024-02-29');
  assert.equal(insertQuery?.values[8], 500000);
  assert.equal(insertQuery?.values[9], 75000);
  assert.equal(insertQuery?.values[10], 425000);
  assert.equal(state.queries[3]?.text, 'COMMIT');
});

test('createPayrollRunRecord throws RepositoryConflictError (409) when duplicate command_id has different request_hash', async () => {
  const { pool, state } = createFakePool(async (text) => {
    if (text.includes('INSERT INTO app.payroll_runs')) {
      return { rows: [], rowCount: 0 };
    }
    if (text.includes('FROM app.payroll_runs')) {
      return {
        rows: [
          {
            id: '88888888-8888-4888-8888-888888888888',
            command_id: 'cmd_pay_conflict',
            currency_code: 'BDT',
            period_start: '2026-03-01',
            period_end: '2026-03-31',
            gross_minor: 100000,
            deductions_minor: 10000,
            net_minor: 90000,
            status: 'draft',
            request_hash: 'c'.repeat(64),
          },
        ],
        rowCount: 1,
      };
    }
    return { rows: [], rowCount: 0 };
  });

  await assert.rejects(
    createPayrollRunRecord(pool, sampleContext, {
      commandId: 'cmd_pay_conflict',
      period: '2026-03',
      currency: 'BDT',
      grossMinor: 200000,
      deductionMinor: 20000,
      netMinor: 180000,
      employeeCount: 5,
    }),
    (err: unknown) =>
      err instanceof RepositoryConflictError &&
      err.statusCode === 409 &&
      /different/i.test(err.message),
  );

  assert.equal(state.queries.at(-1)?.text, 'ROLLBACK');
});

test('transitionProjectTaskRecord updates status and increments revision under RLS', async () => {
  const { pool, state } = createFakePool(async (text) => {
    if (text.includes('UPDATE app.project_tasks')) {
      return {
        rows: [
          {
            id: '12121212-1212-4212-8212-121212121212',
            status: 'in_review',
            revision: 3,
          },
        ],
        rowCount: 1,
      };
    }
    return { rows: [], rowCount: 0 };
  });

  const result = await transitionProjectTaskRecord(pool, sampleContext, {
    taskId: '12121212-1212-4212-8212-121212121212',
    commandId: 'cmd_task_0001',
    expectedRevision: 2,
    nextStatus: 'in_review',
  });

  assert.deepEqual(result, {
    taskId: '12121212-1212-4212-8212-121212121212',
    status: 'in_review',
    revision: 3,
  });
  assert.equal(state.queries[0]?.text, 'BEGIN');
  assert.equal(state.queries[1]?.text, "SELECT set_config('app.tenant_id', $1, true)");
  assert.match(state.queries[2]?.text ?? '', /UPDATE app\.project_tasks/);
  assert.deepEqual(state.queries[2]?.values, [
    sampleContext.tenantId,
    '12121212-1212-4212-8212-121212121212',
    'in_review',
    2,
  ]);
  assert.equal(state.queries[3]?.text, 'COMMIT');
});

test('transitionProjectTaskRecord throws RepositoryConflictError (409) on expectedRevision mismatch', async () => {
  const { pool, state } = createFakePool(async () => ({ rows: [], rowCount: 0 }));

  await assert.rejects(
    transitionProjectTaskRecord(pool, sampleContext, {
      taskId: '12121212-1212-4212-8212-121212121212',
      commandId: 'cmd_task_stale',
      expectedRevision: 99,
      nextStatus: 'done',
    }),
    (err: unknown) =>
      err instanceof RepositoryConflictError &&
      err.statusCode === 409 &&
      /revision/i.test(err.message),
  );

  assert.equal(state.queries.at(-1)?.text, 'ROLLBACK');
});

test('createPosSaleRecord inserts POS sale with exact minor units and request_hash under RLS', async () => {
  const { pool, state } = createFakePool(async (text, values) => {
    if (text.includes('INSERT INTO app.pos_sales')) {
      return { rows: [{ id: values[0], status: 'completed' }], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  });

  const result = await createPosSaleRecord(pool, sampleContext, {
    commandId: 'cmd_pos_0001',
    registerCode: 'REG-01',
    paymentMethod: 'bkash',
    totalMinor: 25500,
    currency: 'BDT',
  });

  assert.equal(result.commandId, 'cmd_pos_0001');
  assert.equal(result.paymentMethod, 'bkash');
  assert.equal(result.totalMinor, 25500);
  assert.equal(result.currency, 'BDT');
  assert.equal(result.status, 'completed');
  assert.match(result.saleId, /^[0-9a-f-]{36}$/);

  assert.equal(state.queries[0]?.text, 'BEGIN');
  assert.equal(state.queries[1]?.text, "SELECT set_config('app.tenant_id', $1, true)");
  const insertQuery = state.queries[2];
  assert.match(insertQuery?.text ?? '', /INSERT INTO app\.pos_sales/);
  assert.equal(insertQuery?.values[1], sampleContext.tenantId);
  assert.equal(insertQuery?.values[2], sampleContext.branchId);
  assert.equal(insertQuery?.values[3], 'cmd_pos_0001');
  assert.match(String(insertQuery?.values[4]), /^[0-9a-f]{64}$/);
  assert.equal(insertQuery?.values[5], 'bkash');
  assert.equal(insertQuery?.values[6], 25500);
  assert.equal(insertQuery?.values[7], 'BDT');
  assert.equal(state.queries[3]?.text, 'COMMIT');
  assert.equal(state.released, true);
});

test('createPosSaleRecord throws RepositoryConflictError (409) when duplicate command_id has different request_hash', async () => {
  const { pool, state } = createFakePool(async (text) => {
    if (text.includes('INSERT INTO app.pos_sales')) {
      return { rows: [], rowCount: 0 };
    }
    if (text.includes('FROM app.pos_sales')) {
      return {
        rows: [
          {
            id: '13131313-1313-4313-8313-131313131313',
            command_id: 'cmd_pos_conflict',
            payment_method: 'cash',
            total_minor: 10000,
            currency: 'BDT',
            status: 'completed',
            request_hash: 'd'.repeat(64),
          },
        ],
        rowCount: 1,
      };
    }
    return { rows: [], rowCount: 0 };
  });

  await assert.rejects(
    createPosSaleRecord(pool, sampleContext, {
      commandId: 'cmd_pos_conflict',
      registerCode: 'REG-01',
      paymentMethod: 'card',
      totalMinor: 25500,
      currency: 'BDT',
    }),
    (err: unknown) =>
      err instanceof RepositoryConflictError &&
      err.statusCode === 409 &&
      /different/i.test(err.message),
  );

  assert.equal(state.queries.at(-1)?.text, 'ROLLBACK');
});

test('createEcommerceOrderRecord inserts ecommerce order with exact minor units and request_hash under RLS', async () => {
  const { pool, state } = createFakePool(async (text, values) => {
    if (text.includes('INSERT INTO app.ecommerce_orders')) {
      return { rows: [{ id: values[0], status: 'pending' }], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  });

  const result = await createEcommerceOrderRecord(pool, sampleContext, {
    commandId: 'cmd_ecom_0001',
    channel: 'facebook',
    courierCode: 'pathao',
    totalMinor: 149900,
    currency: 'BDT',
  });

  assert.equal(result.commandId, 'cmd_ecom_0001');
  assert.equal(result.channel, 'facebook');
  assert.equal(result.courierCode, 'pathao');
  assert.equal(result.totalMinor, 149900);
  assert.equal(result.currency, 'BDT');
  assert.equal(result.status, 'pending');
  assert.match(result.orderId, /^[0-9a-f-]{36}$/);

  assert.equal(state.queries[0]?.text, 'BEGIN');
  assert.equal(state.queries[1]?.text, "SELECT set_config('app.tenant_id', $1, true)");
  const insertQuery = state.queries[2];
  assert.match(insertQuery?.text ?? '', /INSERT INTO app\.ecommerce_orders/);
  assert.equal(insertQuery?.values[1], sampleContext.tenantId);
  assert.equal(insertQuery?.values[2], sampleContext.branchId);
  assert.equal(insertQuery?.values[3], 'cmd_ecom_0001');
  assert.match(String(insertQuery?.values[4]), /^[0-9a-f]{64}$/);
  assert.equal(insertQuery?.values[5], 'facebook');
  assert.equal(insertQuery?.values[6], 'pathao');
  assert.equal(insertQuery?.values[7], 149900);
  assert.equal(insertQuery?.values[8], 'BDT');
  assert.equal(state.queries[3]?.text, 'COMMIT');
  assert.equal(state.released, true);
});

test('createEcommerceOrderRecord throws RepositoryConflictError (409) when duplicate command_id has different request_hash', async () => {
  const { pool, state } = createFakePool(async (text) => {
    if (text.includes('INSERT INTO app.ecommerce_orders')) {
      return { rows: [], rowCount: 0 };
    }
    if (text.includes('FROM app.ecommerce_orders')) {
      return {
        rows: [
          {
            id: '14141414-1414-4414-8414-141414141414',
            command_id: 'cmd_ecom_conflict',
            channel: 'web',
            courier_code: null,
            total_minor: 50000,
            currency: 'BDT',
            status: 'pending',
            request_hash: 'e'.repeat(64),
          },
        ],
        rowCount: 1,
      };
    }
    return { rows: [], rowCount: 0 };
  });

  await assert.rejects(
    createEcommerceOrderRecord(pool, sampleContext, {
      commandId: 'cmd_ecom_conflict',
      channel: 'marketplace',
      courierCode: 'steadfast',
      totalMinor: 75000,
      currency: 'BDT',
    }),
    (err: unknown) =>
      err instanceof RepositoryConflictError &&
      err.statusCode === 409 &&
      /different/i.test(err.message),
  );

  assert.equal(state.queries.at(-1)?.text, 'ROLLBACK');
});

test('createWorkOrderRecord inserts manufacturing work order with request_hash under RLS', async () => {
  const { pool, state } = createFakePool(async (text, values) => {
    if (text.includes('INSERT INTO app.manufacturing_work_orders')) {
      return { rows: [{ id: values[0], status: 'planned', revision: 1 }], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  });

  const result = await createWorkOrderRecord(pool, sampleContext, {
    commandId: 'cmd_wo_0001',
    bomCode: 'BOM-SHIRT-01',
    productId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    targetQuantity: 250,
    dueDate: '2026-04-30',
  });

  assert.equal(result.commandId, 'cmd_wo_0001');
  assert.equal(result.bomCode, 'BOM-SHIRT-01');
  assert.equal(result.productId, 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa');
  assert.equal(result.targetQuantity, 250);
  assert.equal(result.dueDate, '2026-04-30');
  assert.equal(result.revision, 1);
  assert.equal(result.status, 'planned');
  assert.match(result.workOrderId, /^[0-9a-f-]{36}$/);

  assert.equal(state.queries[0]?.text, 'BEGIN');
  assert.equal(state.queries[1]?.text, "SELECT set_config('app.tenant_id', $1, true)");
  const insertQuery = state.queries[2];
  assert.match(insertQuery?.text ?? '', /INSERT INTO app\.manufacturing_work_orders/);
  assert.equal(insertQuery?.values[1], sampleContext.tenantId);
  assert.equal(insertQuery?.values[2], sampleContext.branchId);
  assert.equal(insertQuery?.values[3], 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa');
  assert.equal(insertQuery?.values[4], 'cmd_wo_0001');
  assert.match(String(insertQuery?.values[5]), /^[0-9a-f]{64}$/);
  assert.equal(insertQuery?.values[6], 'BOM-SHIRT-01');
  assert.equal(insertQuery?.values[7], 250);
  assert.equal(insertQuery?.values[8], '2026-04-30');
  assert.equal(state.queries[3]?.text, 'COMMIT');
  assert.equal(state.released, true);
});

test('createWorkOrderRecord throws RepositoryConflictError (409) when duplicate command_id has different request_hash', async () => {
  const { pool, state } = createFakePool(async (text) => {
    if (text.includes('INSERT INTO app.manufacturing_work_orders')) {
      return { rows: [], rowCount: 0 };
    }
    if (text.includes('FROM app.manufacturing_work_orders')) {
      return {
        rows: [
          {
            id: '15151515-1515-4515-8515-151515151515',
            command_id: 'cmd_wo_conflict',
            product_id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
            bom_code: 'BOM-SHIRT-01',
            target_quantity: 100,
            due_date: '2026-04-15',
            revision: 1,
            status: 'planned',
            request_hash: '9'.repeat(64),
          },
        ],
        rowCount: 1,
      };
    }
    return { rows: [], rowCount: 0 };
  });

  await assert.rejects(
    createWorkOrderRecord(pool, sampleContext, {
      commandId: 'cmd_wo_conflict',
      bomCode: 'BOM-SHIRT-02',
      productId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      targetQuantity: 250,
      dueDate: '2026-04-30',
    }),
    (err: unknown) =>
      err instanceof RepositoryConflictError &&
      err.statusCode === 409 &&
      /different/i.test(err.message),
  );

  assert.equal(state.queries.at(-1)?.text, 'ROLLBACK');
});

function assertBoundedRlsListQuery(
  state: FakePoolState,
  expectedTable: string,
  expectedLimit: number,
  expectedOffset: number,
): string {
  assert.equal(state.released, true);
  assert.equal(state.discarded, false);
  assert.equal(state.queries[0]?.text, 'BEGIN');
  assert.equal(state.queries[1]?.text, "SELECT set_config('app.tenant_id', $1, true)");
  assert.deepEqual(state.queries[1]?.values, [sampleContext.tenantId]);
  const sql = state.queries[2]?.text ?? '';
  assert.doesNotMatch(sql, /SELECT\s+\*/i);
  assert.match(sql, new RegExp(`FROM\\s+app\\.${expectedTable}\\b`));
  assert.match(sql, /WHERE\s+tenant_id\s*=\s*\$1/);
  assert.match(sql, /LIMIT\s+\$2\s+OFFSET\s+\$3/);
  assert.deepEqual(state.queries[2]?.values, [
    sampleContext.tenantId,
    expectedLimit,
    expectedOffset,
  ]);
  assert.equal(state.queries[3]?.text, 'COMMIT');
  return sql;
}

test('listSalesOrders executes bounded explicit-column query under RLS with default pagination', async () => {
  const { pool, state } = createFakePool(async () => ({
    rows: [
      {
        id: 'aaaaaaaa-0001-4000-8000-000000000001',
        branch_id: sampleContext.branchId,
        customer_ref: 'cust_0001',
        command_id: 'cmd_so_1',
        currency_code: 'BDT',
        subtotal_minor: '1000',
        discount_minor: '100',
        tax_minor: '50',
        total_minor: '950',
        status: 'draft',
        revision: 1,
        created_at: new Date('2026-04-01T10:00:00.000Z'),
        updated_at: '2026-04-01T10:05:00.000Z',
      },
    ],
    rowCount: 1,
  }));

  const result = await listSalesOrders(pool, sampleContext);
  assertBoundedRlsListQuery(state, 'sales_orders', 25, 0);
  assert.equal(result.limit, 25);
  assert.equal(result.offset, 0);
  assert.deepEqual(result.items, [
    {
      id: 'aaaaaaaa-0001-4000-8000-000000000001',
      branchId: sampleContext.branchId,
      customerRef: 'cust_0001',
      commandId: 'cmd_so_1',
      currency: 'BDT',
      subtotalMinor: 1000,
      discountMinor: 100,
      taxMinor: 50,
      totalMinor: 950,
      status: 'draft',
      revision: 1,
      createdAt: '2026-04-01T10:00:00.000Z',
      updatedAt: '2026-04-01T10:05:00.000Z',
    },
  ]);
});

test('listInventoryProducts clamps limit > 100 to 100 and offset < 0 to 0 under RLS', async () => {
  const { pool, state } = createFakePool(async () => ({
    rows: [
      {
        id: 'bbbbbbbb-0001-4000-8000-000000000001',
        sku: 'SKU-001',
        name: 'Cotton Shirt',
        unit_code: 'pcs',
        reorder_level: '10',
        unit_price_minor: '125000',
        currency: 'BDT',
        is_active: true,
        created_at: new Date('2026-04-01T08:00:00.000Z'),
      },
    ],
    rowCount: 1,
  }));

  const result = await listInventoryProducts(pool, sampleContext, { limit: 500, offset: -12 });
  assertBoundedRlsListQuery(state, 'inventory_products', 100, 0);
  assert.equal(result.limit, 100);
  assert.equal(result.offset, 0);
  assert.equal(result.items[0]?.unitPriceMinor, 125000);
  assert.equal(result.items[0]?.reorderLevel, 10);
});

test('listCrmLeads projects opaque contact_ref only and clamps limit < 1 to 1 under RLS', async () => {
  const { pool, state } = createFakePool(async () => ({
    rows: [
      {
        id: 'cccccccc-0001-4000-8000-000000000001',
        branch_id: sampleContext.branchId,
        state: 'qualified',
        revision: 2,
        contact_ref: 'cnt_opaque_lead_01',
        reason_code: 'bant_ok',
        created_at: '2026-04-01T09:00:00.000Z',
        updated_at: '2026-04-01T09:30:00.000Z',
      },
    ],
    rowCount: 1,
  }));

  const result = await listCrmLeads(pool, sampleContext, { limit: 0, offset: 5 });
  const sql = assertBoundedRlsListQuery(state, 'crm_leads', 1, 5);
  assert.match(sql, /\bcontact_ref\b/);
  assert.doesNotMatch(sql, /\b(email|phone|full_name|address)\b/i);
  assert.equal(result.items[0]?.contactRef, 'cnt_opaque_lead_01');
  assert.equal(result.limit, 1);
  assert.equal(result.offset, 5);
});

test('listPurchaseOrders executes bounded explicit-column query under RLS', async () => {
  const { pool, state } = createFakePool(async () => ({
    rows: [
      {
        id: 'dddddddd-0001-4000-8000-000000000001',
        branch_id: sampleContext.branchId,
        supplier_ref: 'sup_0001',
        command_id: 'cmd_po_1',
        currency_code: 'BDT',
        subtotal_minor: '5000',
        discount_minor: '0',
        tax_minor: '0',
        total_minor: '5000',
        status: 'approved',
        revision: 2,
        created_at: '2026-04-02T10:00:00.000Z',
        updated_at: '2026-04-02T11:00:00.000Z',
      },
    ],
    rowCount: 1,
  }));

  const result = await listPurchaseOrders(pool, sampleContext, { limit: 15, offset: 10 });
  assertBoundedRlsListQuery(state, 'purchase_orders', 15, 10);
  assert.equal(result.limit, 15);
  assert.equal(result.offset, 10);
  assert.equal(result.items[0]?.totalMinor, 5000);
  assert.equal(result.items[0]?.supplierRef, 'sup_0001');
});

test('listJournalEntries executes bounded explicit-column query under RLS', async () => {
  const { pool, state } = createFakePool(async () => ({
    rows: [
      {
        id: 'eeeeeeee-0001-4000-8000-000000000001',
        branch_id: sampleContext.branchId,
        command_id: 'cmd_je_1',
        reference_code: 'JE-2026-001',
        entry_date: new Date('2026-04-01T00:00:00.000Z'),
        currency_code: 'BDT',
        memo: 'Opening entry',
        status: 'posted',
        posted_at: new Date('2026-04-01T12:00:00.000Z'),
        created_by_user_id: sampleContext.userId,
        created_at: '2026-04-01T11:00:00.000Z',
        updated_at: '2026-04-01T12:00:00.000Z',
      },
    ],
    rowCount: 1,
  }));

  const result = await listJournalEntries(pool, sampleContext, { limit: 20, offset: 0 });
  assertBoundedRlsListQuery(state, 'journal_entries', 20, 0);
  assert.equal(result.items[0]?.postingDate, '2026-04-01');
  assert.equal(result.items[0]?.postedAt, '2026-04-01T12:00:00.000Z');
  assert.equal(result.items[0]?.referenceCode, 'JE-2026-001');
});

test('listEmployees projects opaque contact_ref only under RLS', async () => {
  const { pool, state } = createFakePool(async () => ({
    rows: [
      {
        id: 'ffffffff-0001-4000-8000-000000000001',
        branch_id: sampleContext.branchId,
        employee_code: 'EMP-001',
        contact_ref: 'cnt_opaque_emp_01',
        status: 'active',
        hired_on: '2026-01-15',
        created_at: '2026-01-15T09:00:00.000Z',
        updated_at: '2026-01-15T09:00:00.000Z',
      },
    ],
    rowCount: 1,
  }));

  const result = await listEmployees(pool, sampleContext, { limit: 50, offset: 25 });
  const sql = assertBoundedRlsListQuery(state, 'employees', 50, 25);
  assert.match(sql, /\bcontact_ref\b/);
  assert.doesNotMatch(sql, /\b(email|phone|full_name|address|nid)\b/i);
  assert.equal(result.items[0]?.contactRef, 'cnt_opaque_emp_01');
  assert.equal(result.items[0]?.hiredOn, '2026-01-15');
});

test('listPayrollRuns executes bounded explicit-column query under RLS', async () => {
  const { pool, state } = createFakePool(async () => ({
    rows: [
      {
        id: '16161616-0001-4000-8000-000000000001',
        branch_id: sampleContext.branchId,
        command_id: 'cmd_pay_1',
        currency_code: 'BDT',
        period_start: '2026-03-01',
        period_end: '2026-03-31',
        gross_minor: '500000',
        deductions_minor: '50000',
        net_minor: '450000',
        status: 'approved',
        created_at: '2026-04-01T09:00:00.000Z',
        updated_at: '2026-04-01T10:00:00.000Z',
      },
    ],
    rowCount: 1,
  }));

  const result = await listPayrollRuns(pool, sampleContext, { limit: 1000, offset: 2 });
  assertBoundedRlsListQuery(state, 'payroll_runs', 100, 2);
  assert.equal(result.limit, 100);
  assert.equal(result.offset, 2);
  assert.equal(result.items[0]?.netMinor, 450000);
  assert.equal(result.items[0]?.periodStart, '2026-03-01');
  assert.equal(result.items[0]?.periodEnd, '2026-03-31');
});

test('listProjectTasks executes bounded explicit-column query under RLS', async () => {
  const { pool, state } = createFakePool(async () => ({
    rows: [
      {
        id: '17171717-0001-4000-8000-000000000001',
        project_id: '18181818-0001-4000-8000-000000000001',
        assignee_employee_id: null,
        title: 'Finalize migration rollout',
        status: 'in_review',
        due_date: '2026-04-15',
        revision: 3,
        created_at: '2026-04-01T09:00:00.000Z',
        updated_at: '2026-04-02T09:00:00.000Z',
      },
    ],
    rowCount: 1,
  }));

  const result = await listProjectTasks(pool, sampleContext, { limit: -5, offset: -1 });
  assertBoundedRlsListQuery(state, 'project_tasks', 1, 0);
  assert.equal(result.limit, 1);
  assert.equal(result.offset, 0);
  assert.equal(result.items[0]?.status, 'in_review');
  assert.equal(result.items[0]?.revision, 3);
  assert.equal(result.items[0]?.dueDate, '2026-04-15');
});
