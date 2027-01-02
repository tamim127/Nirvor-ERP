import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { AuthorizedRequestContext, SalesOrderCreateRequest } from '@nirvor/contracts';
import type { Pool, PoolClient, QueryResult } from 'pg';
import {
  RepositoryConflictError,
  appendInventoryAdjustment,
  createSalesOrderRecord,
  resolveTenantPermissions,
  transitionCrmLeadRecord,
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
