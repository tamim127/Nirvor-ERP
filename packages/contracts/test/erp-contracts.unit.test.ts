import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import { z } from 'zod';
import {
  ECOMMERCE_CHANNELS,
  PERMISSION_CODES,
  POS_PAYMENT_METHODS,
  PROJECT_TASK_STATUSES,
  TENANT_LIFECYCLE_STATUSES,
  branchCreateRequestSchema,
  crmLeadTransitionRequestSchema,
  dashboardSummarySchema,
  ecommerceOrderCreateRequestSchema,
  employeeCreateRequestSchema,
  inventoryAdjustRequestSchema,
  journalEntryCreateRequestSchema,
  journalLineRequestSchema,
  minorUnitsMoneySchema,
  paginatedResultSchema,
  paginationQuerySchema,
  payrollRunCreateRequestSchema,
  permissionCodeSchema,
  posSaleCreateRequestSchema,
  projectTaskTransitionRequestSchema,
  purchaseOrderCreateRequestSchema,
  purchaseOrderLineRequestSchema,
  salesOrderCreateRequestSchema,
  sessionSummarySchema,
  switchContextRequestSchema,
  tenantLifecycleUpdateRequestSchema,
  workOrderCreateRequestSchema,
} from '../src/index.js';

test('permissionCodeSchema accepts documented permissions and rejects unknown codes', () => {
  for (const code of PERMISSION_CODES) {
    assert.equal(permissionCodeSchema.safeParse(code).success, true);
  }
  assert.equal(permissionCodeSchema.safeParse('super.admin.all').success, false);
  assert.equal(permissionCodeSchema.safeParse('').success, false);
  assert.equal(permissionCodeSchema.safeParse('crm.lead.*').success, false);
});

test('switchContextRequestSchema validates UUIDs and rejects unknown fields', () => {
  const valid = { tenantId: randomUUID(), branchId: randomUUID() };
  assert.equal(switchContextRequestSchema.safeParse(valid).success, true);
  assert.equal(switchContextRequestSchema.safeParse({ ...valid, role: 'owner' }).success, false);
  assert.equal(
    switchContextRequestSchema.safeParse({ tenantId: 'not-a-uuid', branchId: valid.branchId })
      .success,
    false,
  );
  assert.equal(
    switchContextRequestSchema.safeParse({ tenantId: valid.tenantId, branchId: 'bad' }).success,
    false,
  );
});

test('sessionSummarySchema validates strict shape and ISO datetime expiresAt', () => {
  const tenantId = randomUUID();
  const valid = {
    userId: randomUUID(),
    activeTenantId: tenantId,
    activeBranchId: randomUUID(),
    tenantIds: [tenantId],
    permissions: ['auth.session.read', 'crm.lead.read'],
    expiresAt: '2027-01-02T09:00:00.000Z',
  };
  assert.equal(sessionSummarySchema.safeParse(valid).success, true);
  assert.equal(sessionSummarySchema.safeParse({ ...valid, passwordHash: 'nope' }).success, false);
  assert.equal(sessionSummarySchema.safeParse({ ...valid, tenantIds: [] }).success, false);
  assert.equal(
    sessionSummarySchema.safeParse({ ...valid, permissions: ['unknown.perm'] }).success,
    false,
  );
  assert.equal(sessionSummarySchema.safeParse({ ...valid, expiresAt: 'tomorrow' }).success, false);
});

test('minorUnitsMoneySchema enforces non-negative integer minor units and defaults currency to BDT', () => {
  const defaulted = minorUnitsMoneySchema.safeParse({ amountMinor: 150000 });
  assert.equal(defaulted.success, true);
  if (defaulted.success) {
    assert.equal(defaulted.data.amountMinor, 150000);
    assert.equal(defaulted.data.currency, 'BDT');
  }

  assert.equal(minorUnitsMoneySchema.safeParse({ amountMinor: 0, currency: 'USD' }).success, true);

  for (const invalid of [-1, -100, 12.5, 0.01, Number.NaN, Number.POSITIVE_INFINITY, 1e20]) {
    assert.equal(minorUnitsMoneySchema.safeParse({ amountMinor: invalid }).success, false);
  }
  assert.equal(minorUnitsMoneySchema.safeParse({ amountMinor: '100' }).success, false);
  assert.equal(
    minorUnitsMoneySchema.safeParse({ amountMinor: 100, currency: 'bdt' }).success,
    false,
  );
  assert.equal(
    minorUnitsMoneySchema.safeParse({ amountMinor: 100, currency: 'TAKA' }).success,
    false,
  );
  assert.equal(minorUnitsMoneySchema.safeParse({ amountMinor: 100, extra: true }).success, false);
});

test('paginationQuerySchema enforces bounded page/pageSize and rejects unknown fields', () => {
  const defaulted = paginationQuerySchema.safeParse({});
  assert.equal(defaulted.success, true);
  if (defaulted.success) {
    assert.deepEqual(defaulted.data, { page: 1, pageSize: 20 });
  }

  const coerced = paginationQuerySchema.safeParse({
    page: '3',
    pageSize: '50',
    search: '  dhaka  ',
  });
  assert.equal(coerced.success, true);
  if (coerced.success) {
    assert.deepEqual(coerced.data, { page: 3, pageSize: 50, search: 'dhaka' });
  }

  assert.equal(paginationQuerySchema.safeParse({ pageSize: 101 }).success, false);
  assert.equal(paginationQuerySchema.safeParse({ pageSize: 0 }).success, false);
  assert.equal(paginationQuerySchema.safeParse({ pageSize: -5 }).success, false);
  assert.equal(paginationQuerySchema.safeParse({ pageSize: 10.5 }).success, false);
  assert.equal(paginationQuerySchema.safeParse({ page: 0 }).success, false);
  assert.equal(paginationQuerySchema.safeParse({ page: 10001 }).success, false);
  assert.equal(paginationQuerySchema.safeParse({ search: '   ' }).success, false);
  assert.equal(paginationQuerySchema.safeParse({ search: 'x'.repeat(121) }).success, false);
  assert.equal(paginationQuerySchema.safeParse({ page: 1, sort: 'drop table' }).success, false);
});

test('paginatedResultSchema wraps item schema strictly with bounded pageSize', () => {
  const itemSchema = z.object({ id: z.string().uuid(), name: z.string() }).strict();
  const resultSchema = paginatedResultSchema(itemSchema);
  const itemId = randomUUID();
  const valid = {
    items: [{ id: itemId, name: 'Dhaka Branch' }],
    page: 1,
    pageSize: 20,
    total: 1,
  };
  assert.equal(resultSchema.safeParse(valid).success, true);
  assert.equal(resultSchema.safeParse({ ...valid, extra: 'nope' }).success, false);
  assert.equal(resultSchema.safeParse({ ...valid, pageSize: 101 }).success, false);
  assert.equal(resultSchema.safeParse({ ...valid, total: -1 }).success, false);
  assert.equal(
    resultSchema.safeParse({
      ...valid,
      items: [{ id: itemId, name: 'Dhaka', secret: 'leak' }],
    }).success,
    false,
  );
});

test('crmLeadTransitionRequestSchema validates transition payload and rejects unknown fields', () => {
  const valid = {
    leadId: randomUUID(),
    commandId: 'cmd_transition_001',
    expectedRevision: 0,
    toState: 'converted',
    contactRef: 'contact_000123',
  };
  assert.equal(crmLeadTransitionRequestSchema.safeParse(valid).success, true);
  assert.equal(
    crmLeadTransitionRequestSchema.safeParse({
      leadId: 'lead_000123',
      commandId: 'cmd_disqualify_001',
      expectedRevision: 2,
      toState: 'disqualified',
      reasonCode: 'invalid_budget',
    }).success,
    true,
  );
  assert.equal(
    crmLeadTransitionRequestSchema.safeParse({ ...valid, tenantId: 'evil' }).success,
    false,
  );
  assert.equal(
    crmLeadTransitionRequestSchema.safeParse({ ...valid, toState: 'won' }).success,
    false,
  );
  assert.equal(
    crmLeadTransitionRequestSchema.safeParse({ ...valid, expectedRevision: -1 }).success,
    false,
  );
  assert.equal(
    crmLeadTransitionRequestSchema.safeParse({ ...valid, expectedRevision: 1.5 }).success,
    false,
  );
});

test('salesOrderCreateRequestSchema validates integer quantities and minor-unit prices', () => {
  const valid = {
    commandId: 'cmd_sales_001',
    customerId: randomUUID(),
    lines: [{ productId: 'prod_000001', quantity: 5, unitPriceMinor: 25000 }],
  };
  const parsed = salesOrderCreateRequestSchema.safeParse(valid);
  assert.equal(parsed.success, true);
  if (parsed.success) {
    assert.equal(parsed.data.currency, 'BDT');
  }

  assert.equal(salesOrderCreateRequestSchema.safeParse({ ...valid, lines: [] }).success, false);
  assert.equal(
    salesOrderCreateRequestSchema.safeParse({
      ...valid,
      lines: [{ productId: 'prod_000001', quantity: 1.5, unitPriceMinor: 25000 }],
    }).success,
    false,
  );
  assert.equal(
    salesOrderCreateRequestSchema.safeParse({
      ...valid,
      lines: [{ productId: 'prod_000001', quantity: 1, unitPriceMinor: -100 }],
    }).success,
    false,
  );
  assert.equal(
    salesOrderCreateRequestSchema.safeParse({
      ...valid,
      lines: [{ productId: 'prod_000001', quantity: 1, unitPriceMinor: 99.99 }],
    }).success,
    false,
  );
  assert.equal(
    salesOrderCreateRequestSchema.safeParse({
      ...valid,
      lines: [{ productId: 'prod_000001', quantity: 1, unitPriceMinor: 100, discount: 50 }],
    }).success,
    false,
  );
  assert.equal(salesOrderCreateRequestSchema.safeParse({ ...valid, totalMinor: 1 }).success, false);
});

test('inventoryAdjustRequestSchema enforces non-zero integer delta and reasonCode', () => {
  const validOut = {
    commandId: 'cmd_inv_001',
    productId: 'prod_000001',
    warehouseId: randomUUID(),
    deltaQuantity: -10,
    reasonCode: 'stock_damage',
  };
  assert.equal(inventoryAdjustRequestSchema.safeParse(validOut).success, true);
  assert.equal(
    inventoryAdjustRequestSchema.safeParse({ ...validOut, deltaQuantity: 25 }).success,
    true,
  );
  assert.equal(
    inventoryAdjustRequestSchema.safeParse({ ...validOut, deltaQuantity: 0 }).success,
    false,
  );
  assert.equal(
    inventoryAdjustRequestSchema.safeParse({ ...validOut, deltaQuantity: 2.5 }).success,
    false,
  );
  assert.equal(
    inventoryAdjustRequestSchema.safeParse({ ...validOut, reasonCode: 'BAD REASON' }).success,
    false,
  );
  assert.equal(
    inventoryAdjustRequestSchema.safeParse({ ...validOut, bypassLock: true }).success,
    false,
  );
});

test('purchaseOrder schemas validate integer minor units, optional expectedRevision, and .strict()', () => {
  const validLine = { productId: 'prod_000001', quantity: 10, unitCostMinor: 45000 };
  assert.equal(purchaseOrderLineRequestSchema.safeParse(validLine).success, true);
  assert.equal(
    purchaseOrderLineRequestSchema.safeParse({ ...validLine, unitCostMinor: 12.5 }).success,
    false,
  );
  assert.equal(
    purchaseOrderLineRequestSchema.safeParse({ ...validLine, unitCostMinor: -1 }).success,
    false,
  );
  assert.equal(
    purchaseOrderLineRequestSchema.safeParse({ ...validLine, taxOverride: 5 }).success,
    false,
  );

  const valid = {
    commandId: 'cmd_po_0001',
    supplierId: randomUUID(),
    lines: [validLine],
  };
  const parsed = purchaseOrderCreateRequestSchema.safeParse(valid);
  assert.equal(parsed.success, true);
  if (parsed.success) {
    assert.equal(parsed.data.currency, 'BDT');
    assert.equal(parsed.data.expectedRevision, undefined);
  }

  assert.equal(
    purchaseOrderCreateRequestSchema.safeParse({ ...valid, expectedRevision: 3 }).success,
    true,
  );
  assert.equal(
    purchaseOrderCreateRequestSchema.safeParse({ ...valid, expectedRevision: -1 }).success,
    false,
  );
  assert.equal(purchaseOrderCreateRequestSchema.safeParse({ ...valid, lines: [] }).success, false);
  assert.equal(
    purchaseOrderCreateRequestSchema.safeParse({ ...valid, tenantId: randomUUID() }).success,
    false,
  );
});

test('journal schemas enforce double-entry line hygiene, BigInt balance, and .strict()', () => {
  assert.equal(
    journalLineRequestSchema.safeParse({ accountCode: '1000', debitMinor: 5000, creditMinor: 0 })
      .success,
    true,
  );
  assert.equal(
    journalLineRequestSchema.safeParse({ accountCode: '1000', debitMinor: 5000, creditMinor: 5000 })
      .success,
    false,
  );
  assert.equal(
    journalLineRequestSchema.safeParse({ accountCode: '1000', debitMinor: 0, creditMinor: 0 })
      .success,
    false,
  );
  assert.equal(
    journalLineRequestSchema.safeParse({
      accountCode: '1000',
      debitMinor: 100,
      creditMinor: 0,
      extra: 'nope',
    }).success,
    false,
  );

  const valid = {
    commandId: 'cmd_je_0001',
    postingDate: '2027-01-02',
    reference: 'inv_2027_0001',
    description: 'Cash sale posting',
    lines: [
      { accountCode: '1010', debitMinor: 115000, creditMinor: 0 },
      { accountCode: '4010', debitMinor: 0, creditMinor: 100000 },
      { accountCode: '2110', debitMinor: 0, creditMinor: 15000 },
    ],
  };
  const parsed = journalEntryCreateRequestSchema.safeParse(valid);
  assert.equal(parsed.success, true);
  if (parsed.success) {
    assert.equal(parsed.data.currency, 'BDT');
  }

  // Unbalanced entry rejected
  assert.equal(
    journalEntryCreateRequestSchema.safeParse({
      ...valid,
      lines: [
        { accountCode: '1010', debitMinor: 115000, creditMinor: 0 },
        { accountCode: '4010', debitMinor: 0, creditMinor: 100000 },
      ],
    }).success,
    false,
  );

  // Unknown field rejected
  assert.equal(
    journalEntryCreateRequestSchema.safeParse({ ...valid, approvedBy: 'admin' }).success,
    false,
  );

  // Invalid date / too few lines rejected
  assert.equal(
    journalEntryCreateRequestSchema.safeParse({ ...valid, postingDate: '02-01-2027' }).success,
    false,
  );
  assert.equal(
    journalEntryCreateRequestSchema.safeParse({
      ...valid,
      lines: [{ accountCode: '1010', debitMinor: 100, creditMinor: 0 }],
    }).success,
    false,
  );
});

test('employeeCreateRequestSchema uses opaque contactRef and rejects raw PII/unknown fields', () => {
  const valid = {
    commandId: 'cmd_emp_0001',
    employeeCode: 'EMP-0001',
    contactRef: 'contact_000456',
    departmentCode: 'finance',
    designationCode: 'senior_accountant',
    branchId: randomUUID(),
    joinedDate: '2027-01-01',
  };
  assert.equal(employeeCreateRequestSchema.safeParse(valid).success, true);

  for (const piiField of ['email', 'phone', 'nid', 'fullName', 'bankAccount']) {
    assert.equal(
      employeeCreateRequestSchema.safeParse({ ...valid, [piiField]: 'sensitive-value' }).success,
      false,
    );
  }
  assert.equal(
    employeeCreateRequestSchema.safeParse({ ...valid, employeeCode: 'bad code' }).success,
    false,
  );
  assert.equal(
    employeeCreateRequestSchema.safeParse({ ...valid, joinedDate: 'not-a-date' }).success,
    false,
  );
});

test('payrollRunCreateRequestSchema validates YYYY-MM period, net = gross - deduction, and .strict()', () => {
  const valid = {
    commandId: 'cmd_pay_2027_01',
    period: '2027-01',
    grossMinor: 50000000,
    deductionMinor: 5000000,
    netMinor: 45000000,
    employeeCount: 25,
  };
  const parsed = payrollRunCreateRequestSchema.safeParse(valid);
  assert.equal(parsed.success, true);
  if (parsed.success) {
    assert.equal(parsed.data.currency, 'BDT');
  }

  // Invalid periods rejected
  for (const badPeriod of ['2027-00', '2027-13', '27-01', '2027-1', 'Jan-2027']) {
    assert.equal(
      payrollRunCreateRequestSchema.safeParse({ ...valid, period: badPeriod }).success,
      false,
    );
  }

  // Mismatched netMinor rejected
  assert.equal(
    payrollRunCreateRequestSchema.safeParse({ ...valid, netMinor: 44999999 }).success,
    false,
  );

  // Unknown field rejected
  assert.equal(
    payrollRunCreateRequestSchema.safeParse({ ...valid, bypassApproval: true }).success,
    false,
  );
});

test('projectTaskTransitionRequestSchema enforces allowlist nextStatus and .strict()', () => {
  for (const status of PROJECT_TASK_STATUSES) {
    const valid = {
      taskId: 'task_000123',
      commandId: 'cmd_task_0001',
      expectedRevision: 1,
      nextStatus: status,
    };
    assert.equal(projectTaskTransitionRequestSchema.safeParse(valid).success, true);
  }

  assert.equal(
    projectTaskTransitionRequestSchema.safeParse({
      taskId: 'task_000123',
      commandId: 'cmd_task_0001',
      expectedRevision: 1,
      nextStatus: 'archived',
    }).success,
    false,
  );
  assert.equal(
    projectTaskTransitionRequestSchema.safeParse({
      taskId: 'task_000123',
      commandId: 'cmd_task_0001',
      expectedRevision: -1,
      nextStatus: 'in_progress',
    }).success,
    false,
  );
  assert.equal(
    projectTaskTransitionRequestSchema.safeParse({
      taskId: 'task_000123',
      commandId: 'cmd_task_0001',
      expectedRevision: 0,
      nextStatus: 'done',
      assigneeRole: 'admin',
    }).success,
    false,
  );
});

test('dashboardSummarySchema validates strict typed summary payload', () => {
  const valid = {
    tenantId: randomUUID(),
    branchId: randomUUID(),
    asOf: '2027-01-02T08:45:00.000Z',
    openLeadCount: 12,
    openSalesOrderCount: 7,
    salesTotalMinor: 25000000,
    openPurchaseOrderCount: 4,
    lowStockSkuCount: 3,
    activeEmployeeCount: 42,
    activeProjectTaskCount: 19,
    unbalancedJournalCount: 0,
  };
  const parsed = dashboardSummarySchema.safeParse(valid);
  assert.equal(parsed.success, true);
  if (parsed.success) {
    assert.equal(parsed.data.currency, 'BDT');
  }

  assert.equal(dashboardSummarySchema.safeParse({ ...valid, extraMetric: 1 }).success, false);
  assert.equal(dashboardSummarySchema.safeParse({ ...valid, openLeadCount: -1 }).success, false);
  assert.equal(
    dashboardSummarySchema.safeParse({ ...valid, salesTotalMinor: 12.34 }).success,
    false,
  );
  assert.equal(dashboardSummarySchema.safeParse({ ...valid, asOf: 'today' }).success, false);
});

test('posSaleCreateRequestSchema validates payment methods, non-negative minor units, default currency, and .strict()', () => {
  for (const paymentMethod of POS_PAYMENT_METHODS) {
    const valid = {
      commandId: 'cmd_pos_0001',
      registerCode: 'REG-01',
      paymentMethod,
      totalMinor: paymentMethod === 'cash' ? 0 : 125000,
    };
    const parsed = posSaleCreateRequestSchema.safeParse(valid);
    assert.equal(parsed.success, true);
    if (parsed.success) {
      assert.equal(parsed.data.currency, 'BDT');
    }
  }

  assert.equal(
    posSaleCreateRequestSchema.safeParse({
      commandId: 'cmd_pos_0002',
      registerCode: 'REG-02',
      paymentMethod: 'bkash',
      totalMinor: 5000,
      currency: 'USD',
    }).success,
    true,
  );

  // Invalid paymentMethod enum
  assert.equal(
    posSaleCreateRequestSchema.safeParse({
      commandId: 'cmd_pos_0001',
      registerCode: 'REG-01',
      paymentMethod: 'crypto',
      totalMinor: 1000,
    }).success,
    false,
  );

  // Invalid totalMinor amounts
  for (const invalidAmount of [-1, 10.5, Number.NaN, Number.POSITIVE_INFINITY, 1e20, '100']) {
    assert.equal(
      posSaleCreateRequestSchema.safeParse({
        commandId: 'cmd_pos_0001',
        registerCode: 'REG-01',
        paymentMethod: 'cash',
        totalMinor: invalidAmount,
      }).success,
      false,
    );
  }

  // Invalid currency & extra field (.strict())
  assert.equal(
    posSaleCreateRequestSchema.safeParse({
      commandId: 'cmd_pos_0001',
      registerCode: 'REG-01',
      paymentMethod: 'card',
      totalMinor: 1000,
      currency: 'bdt',
    }).success,
    false,
  );
  assert.equal(
    posSaleCreateRequestSchema.safeParse({
      commandId: 'cmd_pos_0001',
      registerCode: 'REG-01',
      paymentMethod: 'nagad',
      totalMinor: 1000,
      tenantId: randomUUID(),
    }).success,
    false,
  );
});

test('ecommerceOrderCreateRequestSchema validates channels, optional courierCode, minor units, and .strict()', () => {
  for (const channel of ECOMMERCE_CHANNELS) {
    const valid = {
      commandId: 'cmd_ecom_0001',
      channel,
      totalMinor: 0,
    };
    const parsed = ecommerceOrderCreateRequestSchema.safeParse(valid);
    assert.equal(parsed.success, true);
    if (parsed.success) {
      assert.equal(parsed.data.currency, 'BDT');
      assert.equal(parsed.data.courierCode, undefined);
    }
  }

  assert.equal(
    ecommerceOrderCreateRequestSchema.safeParse({
      commandId: 'cmd_ecom_0002',
      channel: 'facebook',
      courierCode: 'pathao_dhk',
      totalMinor: 250000,
      currency: 'BDT',
    }).success,
    true,
  );

  // Invalid channel enum
  assert.equal(
    ecommerceOrderCreateRequestSchema.safeParse({
      commandId: 'cmd_ecom_0001',
      channel: 'instagram',
      totalMinor: 1000,
    }).success,
    false,
  );

  // Invalid totalMinor
  for (const invalidAmount of [-50, 99.95, Number.MAX_SAFE_INTEGER + 1]) {
    assert.equal(
      ecommerceOrderCreateRequestSchema.safeParse({
        commandId: 'cmd_ecom_0001',
        channel: 'web',
        totalMinor: invalidAmount,
      }).success,
      false,
    );
  }

  // Extra field rejected (.strict())
  assert.equal(
    ecommerceOrderCreateRequestSchema.safeParse({
      commandId: 'cmd_ecom_0001',
      channel: 'marketplace',
      totalMinor: 1000,
      discountOverride: 500,
    }).success,
    false,
  );
});

test('workOrderCreateRequestSchema validates uuid productId, positive int targetQuantity, ISO date, and .strict()', () => {
  const valid = {
    commandId: 'cmd_wo_0001',
    bomCode: 'BOM-CHAIR-01',
    productId: randomUUID(),
    targetQuantity: 50,
    dueDate: '2027-02-15',
  };
  assert.equal(workOrderCreateRequestSchema.safeParse(valid).success, true);

  // Invalid productId (not UUID)
  assert.equal(
    workOrderCreateRequestSchema.safeParse({ ...valid, productId: 'prod_000001' }).success,
    false,
  );

  // Invalid targetQuantity (must be positive safe int)
  for (const badQty of [0, -10, 2.5, Number.MAX_SAFE_INTEGER + 1]) {
    assert.equal(
      workOrderCreateRequestSchema.safeParse({ ...valid, targetQuantity: badQty }).success,
      false,
    );
  }

  // Invalid dueDate (not ISO YYYY-MM-DD)
  for (const badDate of ['15-02-2027', '2027-13-01', '2027-02-30', '2027-02-15T00:00:00Z']) {
    assert.equal(
      workOrderCreateRequestSchema.safeParse({ ...valid, dueDate: badDate }).success,
      false,
    );
  }

  // Extra field rejected (.strict())
  assert.equal(
    workOrderCreateRequestSchema.safeParse({ ...valid, bypassInventoryCheck: true }).success,
    false,
  );
});

test('branchCreateRequestSchema validates fields, optional isHeadOffice, and .strict()', () => {
  const valid = {
    code: 'DHK-01',
    name: 'Dhaka Main Branch',
    city: 'Dhaka',
  };
  assert.equal(branchCreateRequestSchema.safeParse(valid).success, true);
  assert.equal(branchCreateRequestSchema.safeParse({ ...valid, isHeadOffice: true }).success, true);
  assert.equal(
    branchCreateRequestSchema.safeParse({ ...valid, isHeadOffice: false }).success,
    true,
  );

  // Invalid code / blank trimmed name or city / non-boolean isHeadOffice
  assert.equal(branchCreateRequestSchema.safeParse({ ...valid, code: 'bad code!' }).success, false);
  assert.equal(branchCreateRequestSchema.safeParse({ ...valid, name: '   ' }).success, false);
  assert.equal(branchCreateRequestSchema.safeParse({ ...valid, city: '' }).success, false);
  assert.equal(
    branchCreateRequestSchema.safeParse({ ...valid, isHeadOffice: 'yes' }).success,
    false,
  );

  // Extra field rejected (.strict())
  assert.equal(
    branchCreateRequestSchema.safeParse({ ...valid, tenantId: randomUUID() }).success,
    false,
  );
});

test('tenantLifecycleUpdateRequestSchema validates UUID, status enum, reasonCode, and .strict()', () => {
  const tenantId = randomUUID();
  for (const nextStatus of TENANT_LIFECYCLE_STATUSES) {
    assert.equal(
      tenantLifecycleUpdateRequestSchema.safeParse({
        tenantId,
        nextStatus,
        reasonCode: 'policy_review',
      }).success,
      true,
    );
  }

  // Invalid tenantId / status enum / reasonCode
  assert.equal(
    tenantLifecycleUpdateRequestSchema.safeParse({
      tenantId: 'not-a-uuid',
      nextStatus: 'active',
      reasonCode: 'policy_review',
    }).success,
    false,
  );
  assert.equal(
    tenantLifecycleUpdateRequestSchema.safeParse({
      tenantId,
      nextStatus: 'deleted',
      reasonCode: 'policy_review',
    }).success,
    false,
  );
  assert.equal(
    tenantLifecycleUpdateRequestSchema.safeParse({
      tenantId,
      nextStatus: 'suspended',
      reasonCode: 'BAD REASON',
    }).success,
    false,
  );

  // Extra field rejected (.strict())
  assert.equal(
    tenantLifecycleUpdateRequestSchema.safeParse({
      tenantId,
      nextStatus: 'closed',
      reasonCode: 'account_closure',
      actorRole: 'super_admin',
    }).success,
    false,
  );
});
