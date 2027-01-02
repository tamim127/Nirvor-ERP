import { createHash, randomUUID } from 'node:crypto';
import {
  calculateLineTotalMinor,
  calculateSalesOrderTotals,
  crmLeadTransitionRequestSchema,
  ecommerceChannelSchema,
  ecommerceOrderCreateRequestSchema,
  employeeCreateRequestSchema,
  inventoryAdjustRequestSchema,
  journalEntryCreateRequestSchema,
  leadStateSchema,
  payrollRunCreateRequestSchema,
  permissionCodeSchema,
  posPaymentMethodSchema,
  posSaleCreateRequestSchema,
  projectTaskStatusSchema,
  projectTaskTransitionRequestSchema,
  purchaseOrderCreateRequestSchema,
  salesOrderCreateRequestSchema,
  workOrderCreateRequestSchema,
  type AuthorizedRequestContext,
  type CrmLeadTransitionRequest,
  type EcommerceChannel,
  type EcommerceOrderCreateRequest,
  type EmployeeCreateRequest,
  type InventoryAdjustRequest,
  type JournalEntryCreateRequest,
  type LeadStateContract,
  type PayrollRunCreateRequest,
  type PermissionCode,
  type PosPaymentMethod,
  type PosSaleCreateRequest,
  type ProjectTaskStatus,
  type ProjectTaskTransitionRequest,
  type PurchaseOrderCreateRequest,
  type SalesOrderCreateRequest,
  type WorkOrderCreateRequest,
} from '@nirvor/contracts';
import type { Pool } from 'pg';
import { withAuthorizedTenant } from './tenant-context.js';

interface PermissionCodeRow {
  readonly code: string;
}

interface CatalogProductRow {
  readonly id: string;
  readonly sku: string;
  readonly unit_price_minor: string | number;
  readonly currency: string;
}

interface ExistingSalesOrderRow {
  readonly id: string;
  readonly command_id: string;
  readonly currency_code: string;
  readonly subtotal_minor: string | number;
  readonly discount_minor: string | number;
  readonly tax_minor: string | number;
  readonly total_minor: string | number;
  readonly request_hash: string | null;
}

interface ExistingLedgerRow {
  readonly id: string;
  readonly delta_quantity: string | number;
  readonly request_hash: string | null;
}

interface LineCountRow {
  readonly line_count: string | number;
}

interface CrmLeadRow {
  readonly id: string;
  readonly state: string;
  readonly revision: string | number;
}

interface ExistingPurchaseOrderRow {
  readonly id: string;
  readonly command_id: string;
  readonly currency_code: string;
  readonly subtotal_minor: string | number;
  readonly discount_minor: string | number;
  readonly tax_minor: string | number;
  readonly total_minor: string | number;
  readonly status: string;
  readonly revision: string | number;
  readonly request_hash: string | null;
}

interface ExistingJournalEntryRow {
  readonly id: string;
  readonly command_id: string;
  readonly reference_code: string;
  readonly entry_date: string | Date;
  readonly currency_code: string;
  readonly status: string;
  readonly request_hash: string | null;
}

interface ExistingPayrollRunRow {
  readonly id: string;
  readonly command_id: string;
  readonly currency_code: string;
  readonly period_start: string | Date;
  readonly period_end: string | Date;
  readonly gross_minor: string | number;
  readonly deductions_minor: string | number;
  readonly net_minor: string | number;
  readonly status: string;
  readonly request_hash: string | null;
}

interface ProjectTaskRow {
  readonly id: string;
  readonly status: string;
  readonly revision: string | number;
}

interface ExistingPosSaleRow {
  readonly id: string;
  readonly command_id: string;
  readonly payment_method: string;
  readonly total_minor: string | number;
  readonly currency: string;
  readonly status: string;
  readonly request_hash: string | null;
}

interface ExistingEcommerceOrderRow {
  readonly id: string;
  readonly command_id: string;
  readonly channel: string;
  readonly courier_code: string | null;
  readonly total_minor: string | number;
  readonly currency: string;
  readonly status: string;
  readonly request_hash: string | null;
}

interface ExistingWorkOrderRow {
  readonly id: string;
  readonly command_id: string;
  readonly product_id: string;
  readonly bom_code: string | null;
  readonly target_quantity: string | number;
  readonly due_date: string | Date;
  readonly revision: string | number;
  readonly status: string;
  readonly request_hash: string | null;
}

export class RepositoryConflictError extends Error {
  readonly statusCode = 409 as const;

  constructor(message: string) {
    super(message);
    this.name = 'RepositoryConflictError';
  }
}

export interface SalesOrderRecordResult {
  readonly orderId: string;
  readonly commandId: string;
  readonly currency: string;
  readonly subtotalMinor: number;
  readonly discountMinor: number;
  readonly taxMinor: number;
  readonly totalMinor: number;
  readonly lineCount: number;
}

export interface InventoryAdjustmentResult {
  readonly ledgerEntryId: string;
  readonly deltaQuantity: number;
}

export interface CrmLeadTransitionResult {
  readonly leadId: string;
  readonly state: LeadStateContract;
  readonly revision: number;
}

export interface PurchaseOrderRecordResult {
  readonly purchaseOrderId: string;
  readonly commandId: string;
  readonly currency: string;
  readonly subtotalMinor: number;
  readonly discountMinor: number;
  readonly taxMinor: number;
  readonly totalMinor: number;
  readonly status: string;
  readonly revision: number;
  readonly lineCount: number;
}

export interface JournalEntryRecordResult {
  readonly journalEntryId: string;
  readonly commandId: string;
  readonly referenceCode: string;
  readonly postingDate: string;
  readonly currency: string;
  readonly totalDebitMinor: number;
  readonly totalCreditMinor: number;
  readonly lineCount: number;
  readonly status: string;
}

export interface EmployeeRecordResult {
  readonly employeeId: string;
  readonly employeeCode: string;
  readonly branchId: string;
  readonly contactRef: string;
  readonly hiredOn: string;
  readonly status: string;
}

export interface PayrollRunRecordResult {
  readonly payrollRunId: string;
  readonly commandId: string;
  readonly currency: string;
  readonly periodStart: string;
  readonly periodEnd: string;
  readonly grossMinor: number;
  readonly deductionsMinor: number;
  readonly netMinor: number;
  readonly status: string;
}

export interface ProjectTaskTransitionResult {
  readonly taskId: string;
  readonly status: ProjectTaskStatus;
  readonly revision: number;
}

export interface PosSaleRecordResult {
  readonly saleId: string;
  readonly commandId: string;
  readonly paymentMethod: PosPaymentMethod;
  readonly totalMinor: number;
  readonly currency: string;
  readonly status: string;
}

export interface EcommerceOrderRecordResult {
  readonly orderId: string;
  readonly commandId: string;
  readonly channel: EcommerceChannel;
  readonly courierCode: string | null;
  readonly totalMinor: number;
  readonly currency: string;
  readonly status: string;
}

export interface WorkOrderRecordResult {
  readonly workOrderId: string;
  readonly commandId: string;
  readonly productId: string;
  readonly bomCode: string | null;
  readonly targetQuantity: number;
  readonly dueDate: string;
  readonly revision: number;
  readonly status: string;
}

function canonicalizeJson(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalizeJson(item)).join(',')}]`;
  }
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record)
    .filter((key) => record[key] !== undefined)
    .sort();
  return `{${keys.map((key) => `${JSON.stringify(key)}:${canonicalizeJson(record[key])}`).join(',')}}`;
}

function computeCanonicalRequestHash(payload: unknown): string {
  return createHash('sha256').update(canonicalizeJson(payload)).digest('hex');
}

/**
 * Resolves effective RBAC permissions for the active user and tenant inside RLS scope.
 * Default-deny: returns an empty array when no active role assignments exist.
 */
export async function resolveTenantPermissions(
  pool: Pool,
  context: AuthorizedRequestContext,
): Promise<PermissionCode[]> {
  return withAuthorizedTenant(pool, context, async (client) => {
    const result = await client.query<PermissionCodeRow>(
      `SELECT DISTINCT p.code
         FROM app.membership_roles mr
         JOIN app.roles r
           ON r.tenant_id = mr.tenant_id
          AND r.id = mr.role_id
          AND r.status = 'active'
         JOIN app.role_permissions rp
           ON rp.tenant_id = mr.tenant_id
          AND rp.role_id = mr.role_id
         JOIN app.permissions p
           ON p.tenant_id = rp.tenant_id
          AND p.id = rp.permission_id
        WHERE mr.tenant_id = $1
          AND mr.user_id = $2
          AND mr.revoked_at IS NULL
        ORDER BY p.code ASC`,
      [context.tenantId, context.userId],
    );

    const permissions: PermissionCode[] = [];
    for (const row of result.rows) {
      const parsed = permissionCodeSchema.safeParse(row.code);
      if (parsed.success) {
        permissions.push(parsed.data);
      }
    }
    return permissions;
  });
}

/**
 * Persists a sales order and all order lines atomically inside a single RLS-scoped
 * transaction using server-authoritative catalog prices from app.inventory_products
 * and canonical SHA-256 request_hash idempotency protection.
 */
export async function createSalesOrderRecord(
  pool: Pool,
  context: AuthorizedRequestContext,
  request: SalesOrderCreateRequest,
): Promise<SalesOrderRecordResult> {
  const parsed = salesOrderCreateRequestSchema.parse(request);
  const requestHash = computeCanonicalRequestHash({
    commandId: parsed.commandId,
    customerId: parsed.customerId,
    currency: parsed.currency,
    lines: parsed.lines,
  });
  const orderId = randomUUID();

  return withAuthorizedTenant(pool, context, async (client) => {
    const productRefs = [...new Set(parsed.lines.map((line) => line.productId))];
    const catalogResult = await client.query<CatalogProductRow>(
      `SELECT id, sku, unit_price_minor, currency
         FROM app.inventory_products
        WHERE tenant_id = $1
          AND is_active = true
          AND (id::text = ANY($2::text[]) OR sku = ANY($2::text[]))`,
      [context.tenantId, productRefs],
    );

    const productByRef = new Map<string, CatalogProductRow>();
    for (const row of catalogResult.rows) {
      productByRef.set(row.id, row);
      productByRef.set(row.sku, row);
    }

    const authoritativeLines = parsed.lines.map((line) => {
      const product = productByRef.get(line.productId);
      if (!product) {
        throw new Error(`Product not found or inactive in catalog: ${line.productId}`);
      }
      if (product.currency !== parsed.currency) {
        throw new RepositoryConflictError(
          `Currency mismatch for product ${line.productId}: expected ${product.currency}`,
        );
      }
      const authoritativePriceMinor = Number(product.unit_price_minor);
      if (!Number.isSafeInteger(authoritativePriceMinor) || authoritativePriceMinor < 0) {
        throw new Error(`Invalid authoritative price for product: ${line.productId}`);
      }
      if (line.unitPriceMinor !== authoritativePriceMinor) {
        throw new RepositoryConflictError(
          `Unit price mismatch for product ${line.productId}: client price does not match authoritative catalog price`,
        );
      }
      return {
        productId: line.productId,
        quantity: line.quantity,
        unitPriceMinor: authoritativePriceMinor,
      };
    });

    const totals = calculateSalesOrderTotals(authoritativeLines);

    const insertResult = await client.query<{ id: string }>(
      `INSERT INTO app.sales_orders
         (id, tenant_id, branch_id, customer_ref, command_id, request_hash, currency_code,
          subtotal_minor, discount_minor, tax_minor, total_minor)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       ON CONFLICT (tenant_id, command_id) DO NOTHING
       RETURNING id`,
      [
        orderId,
        context.tenantId,
        context.branchId,
        parsed.customerId,
        parsed.commandId,
        requestHash,
        parsed.currency,
        totals.subtotalMinor,
        totals.discountMinor,
        totals.taxMinor,
        totals.totalMinor,
      ],
    );

    if (insertResult.rows.length === 0) {
      const existingResult = await client.query<ExistingSalesOrderRow>(
        `SELECT id, command_id, currency_code, subtotal_minor, discount_minor,
                tax_minor, total_minor, request_hash
           FROM app.sales_orders
          WHERE tenant_id = $1
            AND command_id = $2`,
        [context.tenantId, parsed.commandId],
      );
      const existing = existingResult.rows[0];
      if (!existing) {
        throw new RepositoryConflictError('Sales order command conflict');
      }
      if (existing.request_hash !== requestHash) {
        throw new RepositoryConflictError(
          'Idempotency key reused with a different sales order payload',
        );
      }
      const lineCountResult = await client.query<LineCountRow>(
        `SELECT COUNT(*)::int AS line_count
           FROM app.sales_order_lines
          WHERE tenant_id = $1
            AND sales_order_id = $2`,
        [context.tenantId, existing.id],
      );
      return {
        orderId: existing.id,
        commandId: existing.command_id,
        currency: existing.currency_code,
        subtotalMinor: Number(existing.subtotal_minor),
        discountMinor: Number(existing.discount_minor),
        taxMinor: Number(existing.tax_minor),
        totalMinor: Number(existing.total_minor),
        lineCount: Number(lineCountResult.rows[0]?.line_count ?? parsed.lines.length),
      };
    }

    for (const line of authoritativeLines) {
      const lineId = randomUUID();
      const lineTotalMinor = calculateLineTotalMinor(line.quantity, line.unitPriceMinor);
      await client.query(
        `INSERT INTO app.sales_order_lines
           (id, tenant_id, sales_order_id, product_ref, quantity, unit_price_minor, line_total_minor)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          lineId,
          context.tenantId,
          orderId,
          line.productId,
          line.quantity,
          line.unitPriceMinor,
          lineTotalMinor,
        ],
      );
    }

    return {
      orderId,
      commandId: parsed.commandId,
      currency: parsed.currency,
      subtotalMinor: totals.subtotalMinor,
      discountMinor: totals.discountMinor,
      taxMinor: totals.taxMinor,
      totalMinor: totals.totalMinor,
      lineCount: authoritativeLines.length,
    };
  });
}

/**
 * Appends an immutable stock adjustment entry to app.inventory_stock_ledger inside
 * an RLS-scoped transaction with canonical SHA-256 request_hash idempotency protection.
 */
export async function appendInventoryAdjustment(
  pool: Pool,
  context: AuthorizedRequestContext,
  request: InventoryAdjustRequest,
): Promise<InventoryAdjustmentResult> {
  const parsed = inventoryAdjustRequestSchema.parse(request);
  const requestHash = computeCanonicalRequestHash({
    commandId: parsed.commandId,
    productId: parsed.productId,
    warehouseId: parsed.warehouseId,
    deltaQuantity: parsed.deltaQuantity,
    reasonCode: parsed.reasonCode,
  });
  const ledgerEntryId = randomUUID();

  return withAuthorizedTenant(pool, context, async (client) => {
    const insertResult = await client.query<{ id: string }>(
      `INSERT INTO app.inventory_stock_ledger
         (id, tenant_id, branch_id, product_id, warehouse_code, command_id,
          request_hash, delta_quantity, reason_code, actor_user_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       ON CONFLICT (tenant_id, command_id) DO NOTHING
       RETURNING id`,
      [
        ledgerEntryId,
        context.tenantId,
        context.branchId,
        parsed.productId,
        parsed.warehouseId,
        parsed.commandId,
        requestHash,
        parsed.deltaQuantity,
        parsed.reasonCode,
        context.userId,
      ],
    );

    if (insertResult.rows.length === 0) {
      const existingResult = await client.query<ExistingLedgerRow>(
        `SELECT id, delta_quantity, request_hash
           FROM app.inventory_stock_ledger
          WHERE tenant_id = $1
            AND command_id = $2`,
        [context.tenantId, parsed.commandId],
      );
      const existing = existingResult.rows[0];
      if (!existing) {
        throw new RepositoryConflictError('Inventory adjustment command conflict');
      }
      if (existing.request_hash !== requestHash) {
        throw new RepositoryConflictError(
          'Idempotency key reused with a different inventory adjustment payload',
        );
      }
      return {
        ledgerEntryId: existing.id,
        deltaQuantity: Number(existing.delta_quantity),
      };
    }

    return {
      ledgerEntryId,
      deltaQuantity: parsed.deltaQuantity,
    };
  });
}

/**
 * Transitions a CRM lead state under RLS with optimistic concurrency control
 * via expectedRevision. Throws RepositoryConflictError on revision mismatch or missing lead.
 */
export async function transitionCrmLeadRecord(
  pool: Pool,
  context: AuthorizedRequestContext,
  request: CrmLeadTransitionRequest,
): Promise<CrmLeadTransitionResult> {
  const parsed = crmLeadTransitionRequestSchema.parse(request);

  return withAuthorizedTenant(pool, context, async (client) => {
    const updateResult = await client.query<CrmLeadRow>(
      `UPDATE app.crm_leads
          SET state = $3,
              revision = revision + 1,
              reason_code = COALESCE($4, reason_code),
              contact_ref = COALESCE($5, contact_ref),
              updated_at = now()
        WHERE tenant_id = $1
          AND id = $2
          AND revision = $6
        RETURNING id, state, revision`,
      [
        context.tenantId,
        parsed.leadId,
        parsed.toState,
        parsed.reasonCode ?? null,
        parsed.contactRef ?? null,
        parsed.expectedRevision,
      ],
    );

    const row = updateResult.rows[0];
    if (!row) {
      throw new RepositoryConflictError(
        'CRM lead transition conflict: expected revision mismatch or lead not found',
      );
    }

    return {
      leadId: row.id,
      state: leadStateSchema.parse(row.state),
      revision: Number(row.revision),
    };
  });
}

function formatDateOnly(value: string | Date): string {
  if (typeof value === 'string') {
    return value.slice(0, 10);
  }
  return value.toISOString().slice(0, 10);
}

/**
 * Persists a purchase order inside an RLS-scoped transaction using exact BigInt
 * minor-unit totals and canonical SHA-256 request_hash idempotency protection.
 */
export async function createPurchaseOrderRecord(
  pool: Pool,
  context: AuthorizedRequestContext,
  request: PurchaseOrderCreateRequest,
): Promise<PurchaseOrderRecordResult> {
  const parsed = purchaseOrderCreateRequestSchema.parse(request);
  let subtotalMinorBigInt = 0n;
  for (const line of parsed.lines) {
    subtotalMinorBigInt += BigInt(line.quantity) * BigInt(line.unitCostMinor);
  }
  const maxSafe = BigInt(Number.MAX_SAFE_INTEGER);
  if (subtotalMinorBigInt > maxSafe) {
    throw new Error('Purchase order subtotal exceeds safe integer range');
  }
  const subtotalMinor = Number(subtotalMinorBigInt);
  const discountMinor = 0;
  const taxMinor = 0;
  const totalMinor = subtotalMinor;

  const requestHash = computeCanonicalRequestHash({
    commandId: parsed.commandId,
    supplierId: parsed.supplierId,
    currency: parsed.currency,
    expectedRevision: parsed.expectedRevision,
    lines: parsed.lines,
  });
  const purchaseOrderId = randomUUID();

  return withAuthorizedTenant(pool, context, async (client) => {
    const insertResult = await client.query<{
      id: string;
      status: string;
      revision: string | number;
    }>(
      `INSERT INTO app.purchase_orders
         (id, tenant_id, branch_id, supplier_ref, command_id, request_hash, currency_code,
          subtotal_minor, discount_minor, tax_minor, total_minor)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       ON CONFLICT (tenant_id, command_id) DO NOTHING
       RETURNING id, status, revision`,
      [
        purchaseOrderId,
        context.tenantId,
        context.branchId,
        parsed.supplierId,
        parsed.commandId,
        requestHash,
        parsed.currency,
        subtotalMinor,
        discountMinor,
        taxMinor,
        totalMinor,
      ],
    );

    const inserted = insertResult.rows[0];
    if (!inserted) {
      const existingResult = await client.query<ExistingPurchaseOrderRow>(
        `SELECT id, command_id, currency_code, subtotal_minor, discount_minor,
                tax_minor, total_minor, status, revision, request_hash
           FROM app.purchase_orders
          WHERE tenant_id = $1
            AND command_id = $2`,
        [context.tenantId, parsed.commandId],
      );
      const existing = existingResult.rows[0];
      if (!existing) {
        throw new RepositoryConflictError('Purchase order command conflict');
      }
      if (existing.request_hash !== requestHash) {
        throw new RepositoryConflictError(
          'Idempotency key reused with a different purchase order payload',
        );
      }
      return {
        purchaseOrderId: existing.id,
        commandId: existing.command_id,
        currency: existing.currency_code,
        subtotalMinor: Number(existing.subtotal_minor),
        discountMinor: Number(existing.discount_minor),
        taxMinor: Number(existing.tax_minor),
        totalMinor: Number(existing.total_minor),
        status: existing.status,
        revision: Number(existing.revision),
        lineCount: parsed.lines.length,
      };
    }

    return {
      purchaseOrderId: inserted.id,
      commandId: parsed.commandId,
      currency: parsed.currency,
      subtotalMinor,
      discountMinor,
      taxMinor,
      totalMinor,
      status: inserted.status,
      revision: Number(inserted.revision),
      lineCount: parsed.lines.length,
    };
  });
}

/**
 * Persists a balanced double-entry journal header and its lines atomically inside
 * a single RLS-scoped transaction with canonical SHA-256 request_hash idempotency.
 */
export async function createJournalEntryRecord(
  pool: Pool,
  context: AuthorizedRequestContext,
  request: JournalEntryCreateRequest,
): Promise<JournalEntryRecordResult> {
  const parsed = journalEntryCreateRequestSchema.parse(request);
  let totalDebitBigInt = 0n;
  let totalCreditBigInt = 0n;
  for (const line of parsed.lines) {
    totalDebitBigInt += BigInt(line.debitMinor);
    totalCreditBigInt += BigInt(line.creditMinor);
  }
  if (totalDebitBigInt !== totalCreditBigInt || totalDebitBigInt <= 0n) {
    throw new Error('Journal entry must be balanced with positive total debit and credit');
  }
  const maxSafe = BigInt(Number.MAX_SAFE_INTEGER);
  if (totalDebitBigInt > maxSafe) {
    throw new Error('Journal entry total exceeds safe integer range');
  }
  const totalMinor = Number(totalDebitBigInt);

  const referenceCode = parsed.reference ?? parsed.commandId;
  const requestHash = computeCanonicalRequestHash({
    commandId: parsed.commandId,
    postingDate: parsed.postingDate,
    reference: parsed.reference,
    currency: parsed.currency,
    description: parsed.description,
    lines: parsed.lines,
  });
  const journalEntryId = randomUUID();

  return withAuthorizedTenant(pool, context, async (client) => {
    const insertResult = await client.query<{ id: string; status: string }>(
      `INSERT INTO app.journal_entries
         (id, tenant_id, branch_id, command_id, request_hash, reference_code,
          entry_date, currency_code, memo, created_by_user_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       ON CONFLICT (tenant_id, command_id) DO NOTHING
       RETURNING id, status`,
      [
        journalEntryId,
        context.tenantId,
        context.branchId,
        parsed.commandId,
        requestHash,
        referenceCode,
        parsed.postingDate,
        parsed.currency,
        parsed.description ?? null,
        context.userId,
      ],
    );

    const inserted = insertResult.rows[0];
    if (!inserted) {
      const existingResult = await client.query<ExistingJournalEntryRow>(
        `SELECT id, command_id, reference_code, entry_date, currency_code, status, request_hash
           FROM app.journal_entries
          WHERE tenant_id = $1
            AND command_id = $2`,
        [context.tenantId, parsed.commandId],
      );
      const existing = existingResult.rows[0];
      if (!existing) {
        throw new RepositoryConflictError('Journal entry command conflict');
      }
      if (existing.request_hash !== requestHash) {
        throw new RepositoryConflictError(
          'Idempotency key reused with a different journal entry payload',
        );
      }
      const lineCountResult = await client.query<LineCountRow>(
        `SELECT COUNT(*)::int AS line_count
           FROM app.journal_lines
          WHERE tenant_id = $1
            AND journal_entry_id = $2`,
        [context.tenantId, existing.id],
      );
      return {
        journalEntryId: existing.id,
        commandId: existing.command_id,
        referenceCode: existing.reference_code,
        postingDate: formatDateOnly(existing.entry_date),
        currency: existing.currency_code,
        totalDebitMinor: totalMinor,
        totalCreditMinor: totalMinor,
        lineCount: Number(lineCountResult.rows[0]?.line_count ?? parsed.lines.length),
        status: existing.status,
      };
    }

    for (const line of parsed.lines) {
      const lineId = randomUUID();
      await client.query(
        `INSERT INTO app.journal_lines
           (id, tenant_id, journal_entry_id, account_code, debit_minor, credit_minor, line_memo)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          lineId,
          context.tenantId,
          inserted.id,
          line.accountCode,
          line.debitMinor,
          line.creditMinor,
          line.memo ?? null,
        ],
      );
    }

    return {
      journalEntryId: inserted.id,
      commandId: parsed.commandId,
      referenceCode,
      postingDate: parsed.postingDate,
      currency: parsed.currency,
      totalDebitMinor: totalMinor,
      totalCreditMinor: totalMinor,
      lineCount: parsed.lines.length,
      status: inserted.status,
    };
  });
}

/**
 * Inserts an employee record inside an RLS-scoped transaction using an opaque
 * contact_ref only (never storing raw PII).
 */
export async function createEmployeeRecord(
  pool: Pool,
  context: AuthorizedRequestContext,
  request: EmployeeCreateRequest,
): Promise<EmployeeRecordResult> {
  const parsed = employeeCreateRequestSchema.parse(request);
  if (parsed.branchId !== context.branchId) {
    throw new RepositoryConflictError(
      'Employee branch does not match active authorized branch context',
    );
  }
  const employeeId = randomUUID();

  return withAuthorizedTenant(pool, context, async (client) => {
    const insertResult = await client.query<{ id: string; status: string }>(
      `INSERT INTO app.employees
         (id, tenant_id, branch_id, employee_code, contact_ref, hired_on)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (tenant_id, employee_code) DO NOTHING
       RETURNING id, status`,
      [
        employeeId,
        context.tenantId,
        context.branchId,
        parsed.employeeCode,
        parsed.contactRef,
        parsed.joinedDate,
      ],
    );

    const inserted = insertResult.rows[0];
    if (!inserted) {
      throw new RepositoryConflictError('Employee code already exists in tenant');
    }

    return {
      employeeId: inserted.id,
      employeeCode: parsed.employeeCode,
      branchId: context.branchId,
      contactRef: parsed.contactRef,
      hiredOn: parsed.joinedDate,
      status: inserted.status,
    };
  });
}

/**
 * Persists a payroll run inside an RLS-scoped transaction using exact BigInt
 * minor-unit arithmetic and canonical SHA-256 request_hash idempotency protection.
 */
export async function createPayrollRunRecord(
  pool: Pool,
  context: AuthorizedRequestContext,
  request: PayrollRunCreateRequest,
): Promise<PayrollRunRecordResult> {
  const parsed = payrollRunCreateRequestSchema.parse(request);
  const grossBigInt = BigInt(parsed.grossMinor);
  const deductionsBigInt = BigInt(parsed.deductionMinor);
  const netBigInt = BigInt(parsed.netMinor);
  if (deductionsBigInt > grossBigInt || grossBigInt - deductionsBigInt !== netBigInt) {
    throw new Error('Payroll run netMinor must equal grossMinor minus deductionMinor');
  }

  const [yearStr, monthStr] = parsed.period.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const periodStart = `${parsed.period}-01`;
  const periodEnd = `${parsed.period}-${String(lastDay).padStart(2, '0')}`;

  const requestHash = computeCanonicalRequestHash({
    commandId: parsed.commandId,
    period: parsed.period,
    currency: parsed.currency,
    grossMinor: parsed.grossMinor,
    deductionMinor: parsed.deductionMinor,
    netMinor: parsed.netMinor,
    employeeCount: parsed.employeeCount,
  });
  const payrollRunId = randomUUID();

  return withAuthorizedTenant(pool, context, async (client) => {
    const insertResult = await client.query<{ id: string; status: string }>(
      `INSERT INTO app.payroll_runs
         (id, tenant_id, branch_id, command_id, request_hash, currency_code,
          period_start, period_end, gross_minor, deductions_minor, net_minor)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       ON CONFLICT (tenant_id, command_id) DO NOTHING
       RETURNING id, status`,
      [
        payrollRunId,
        context.tenantId,
        context.branchId,
        parsed.commandId,
        requestHash,
        parsed.currency,
        periodStart,
        periodEnd,
        parsed.grossMinor,
        parsed.deductionMinor,
        parsed.netMinor,
      ],
    );

    const inserted = insertResult.rows[0];
    if (!inserted) {
      const existingResult = await client.query<ExistingPayrollRunRow>(
        `SELECT id, command_id, currency_code, period_start, period_end,
                gross_minor, deductions_minor, net_minor, status, request_hash
           FROM app.payroll_runs
          WHERE tenant_id = $1
            AND command_id = $2`,
        [context.tenantId, parsed.commandId],
      );
      const existing = existingResult.rows[0];
      if (!existing) {
        throw new RepositoryConflictError('Payroll run command conflict');
      }
      if (existing.request_hash !== requestHash) {
        throw new RepositoryConflictError(
          'Idempotency key reused with a different payroll run payload',
        );
      }
      return {
        payrollRunId: existing.id,
        commandId: existing.command_id,
        currency: existing.currency_code,
        periodStart: formatDateOnly(existing.period_start),
        periodEnd: formatDateOnly(existing.period_end),
        grossMinor: Number(existing.gross_minor),
        deductionsMinor: Number(existing.deductions_minor),
        netMinor: Number(existing.net_minor),
        status: existing.status,
      };
    }

    return {
      payrollRunId: inserted.id,
      commandId: parsed.commandId,
      currency: parsed.currency,
      periodStart,
      periodEnd,
      grossMinor: parsed.grossMinor,
      deductionsMinor: parsed.deductionMinor,
      netMinor: parsed.netMinor,
      status: inserted.status,
    };
  });
}

/**
 * Transitions a project task status under RLS with optimistic concurrency control
 * via expectedRevision. Throws RepositoryConflictError on revision mismatch or missing task.
 */
export async function transitionProjectTaskRecord(
  pool: Pool,
  context: AuthorizedRequestContext,
  request: ProjectTaskTransitionRequest,
): Promise<ProjectTaskTransitionResult> {
  const parsed = projectTaskTransitionRequestSchema.parse(request);

  return withAuthorizedTenant(pool, context, async (client) => {
    const updateResult = await client.query<ProjectTaskRow>(
      `UPDATE app.project_tasks
          SET status = $3,
              revision = revision + 1,
              updated_at = now()
        WHERE tenant_id = $1
          AND id = $2
          AND revision = $4
        RETURNING id, status, revision`,
      [context.tenantId, parsed.taskId, parsed.nextStatus, parsed.expectedRevision],
    );

    const row = updateResult.rows[0];
    if (!row) {
      throw new RepositoryConflictError(
        'Project task transition conflict: expected revision mismatch or task not found',
      );
    }

    return {
      taskId: row.id,
      status: projectTaskStatusSchema.parse(row.status),
      revision: Number(row.revision),
    };
  });
}

/**
 * Persists a POS sale inside an RLS-scoped transaction using exact BIGINT
 * minor units and canonical SHA-256 request_hash idempotency protection.
 */
export async function createPosSaleRecord(
  pool: Pool,
  context: AuthorizedRequestContext,
  request: PosSaleCreateRequest,
): Promise<PosSaleRecordResult> {
  const parsed = posSaleCreateRequestSchema.parse(request);
  const requestHash = computeCanonicalRequestHash({
    commandId: parsed.commandId,
    registerCode: parsed.registerCode,
    paymentMethod: parsed.paymentMethod,
    totalMinor: parsed.totalMinor,
    currency: parsed.currency,
  });
  const saleId = randomUUID();

  return withAuthorizedTenant(pool, context, async (client) => {
    const insertResult = await client.query<{ id: string; status: string }>(
      `INSERT INTO app.pos_sales
         (id, tenant_id, branch_id, command_id, request_hash, payment_method, total_minor, currency)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (tenant_id, command_id) DO NOTHING
       RETURNING id, status`,
      [
        saleId,
        context.tenantId,
        context.branchId,
        parsed.commandId,
        requestHash,
        parsed.paymentMethod,
        parsed.totalMinor,
        parsed.currency,
      ],
    );

    const inserted = insertResult.rows[0];
    if (!inserted) {
      const existingResult = await client.query<ExistingPosSaleRow>(
        `SELECT id, command_id, payment_method, total_minor, currency, status, request_hash
           FROM app.pos_sales
          WHERE tenant_id = $1
            AND command_id = $2`,
        [context.tenantId, parsed.commandId],
      );
      const existing = existingResult.rows[0];
      if (!existing) {
        throw new RepositoryConflictError('POS sale command conflict');
      }
      if (existing.request_hash !== requestHash) {
        throw new RepositoryConflictError(
          'Idempotency key reused with a different POS sale payload',
        );
      }
      return {
        saleId: existing.id,
        commandId: existing.command_id,
        paymentMethod: posPaymentMethodSchema.parse(existing.payment_method),
        totalMinor: Number(existing.total_minor),
        currency: existing.currency,
        status: existing.status,
      };
    }

    return {
      saleId: inserted.id,
      commandId: parsed.commandId,
      paymentMethod: parsed.paymentMethod,
      totalMinor: parsed.totalMinor,
      currency: parsed.currency,
      status: inserted.status,
    };
  });
}

/**
 * Persists an ecommerce order inside an RLS-scoped transaction using exact BIGINT
 * minor units and canonical SHA-256 request_hash idempotency protection.
 */
export async function createEcommerceOrderRecord(
  pool: Pool,
  context: AuthorizedRequestContext,
  request: EcommerceOrderCreateRequest,
): Promise<EcommerceOrderRecordResult> {
  const parsed = ecommerceOrderCreateRequestSchema.parse(request);
  const courierCode = parsed.courierCode ?? null;
  const requestHash = computeCanonicalRequestHash({
    commandId: parsed.commandId,
    channel: parsed.channel,
    courierCode: parsed.courierCode,
    totalMinor: parsed.totalMinor,
    currency: parsed.currency,
  });
  const orderId = randomUUID();

  return withAuthorizedTenant(pool, context, async (client) => {
    const insertResult = await client.query<{ id: string; status: string }>(
      `INSERT INTO app.ecommerce_orders
         (id, tenant_id, branch_id, command_id, request_hash, channel, courier_code,
          total_minor, currency)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (tenant_id, command_id) DO NOTHING
       RETURNING id, status`,
      [
        orderId,
        context.tenantId,
        context.branchId,
        parsed.commandId,
        requestHash,
        parsed.channel,
        courierCode,
        parsed.totalMinor,
        parsed.currency,
      ],
    );

    const inserted = insertResult.rows[0];
    if (!inserted) {
      const existingResult = await client.query<ExistingEcommerceOrderRow>(
        `SELECT id, command_id, channel, courier_code, total_minor, currency, status, request_hash
           FROM app.ecommerce_orders
          WHERE tenant_id = $1
            AND command_id = $2`,
        [context.tenantId, parsed.commandId],
      );
      const existing = existingResult.rows[0];
      if (!existing) {
        throw new RepositoryConflictError('Ecommerce order command conflict');
      }
      if (existing.request_hash !== requestHash) {
        throw new RepositoryConflictError(
          'Idempotency key reused with a different ecommerce order payload',
        );
      }
      return {
        orderId: existing.id,
        commandId: existing.command_id,
        channel: ecommerceChannelSchema.parse(existing.channel),
        courierCode: existing.courier_code,
        totalMinor: Number(existing.total_minor),
        currency: existing.currency,
        status: existing.status,
      };
    }

    return {
      orderId: inserted.id,
      commandId: parsed.commandId,
      channel: parsed.channel,
      courierCode,
      totalMinor: parsed.totalMinor,
      currency: parsed.currency,
      status: inserted.status,
    };
  });
}

/**
 * Persists a manufacturing work order inside an RLS-scoped transaction with
 * canonical SHA-256 request_hash idempotency protection.
 */
export async function createWorkOrderRecord(
  pool: Pool,
  context: AuthorizedRequestContext,
  request: WorkOrderCreateRequest,
): Promise<WorkOrderRecordResult> {
  const parsed = workOrderCreateRequestSchema.parse(request);
  const requestHash = computeCanonicalRequestHash({
    commandId: parsed.commandId,
    bomCode: parsed.bomCode,
    productId: parsed.productId,
    targetQuantity: parsed.targetQuantity,
    dueDate: parsed.dueDate,
  });
  const workOrderId = randomUUID();

  return withAuthorizedTenant(pool, context, async (client) => {
    const insertResult = await client.query<{
      id: string;
      status: string;
      revision: string | number;
    }>(
      `INSERT INTO app.manufacturing_work_orders
         (id, tenant_id, branch_id, product_id, command_id, request_hash,
          bom_code, target_quantity, due_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (tenant_id, command_id) DO NOTHING
       RETURNING id, status, revision`,
      [
        workOrderId,
        context.tenantId,
        context.branchId,
        parsed.productId,
        parsed.commandId,
        requestHash,
        parsed.bomCode,
        parsed.targetQuantity,
        parsed.dueDate,
      ],
    );

    const inserted = insertResult.rows[0];
    if (!inserted) {
      const existingResult = await client.query<ExistingWorkOrderRow>(
        `SELECT id, command_id, product_id, bom_code, target_quantity, due_date,
                revision, status, request_hash
           FROM app.manufacturing_work_orders
          WHERE tenant_id = $1
            AND command_id = $2`,
        [context.tenantId, parsed.commandId],
      );
      const existing = existingResult.rows[0];
      if (!existing) {
        throw new RepositoryConflictError('Work order command conflict');
      }
      if (existing.request_hash !== requestHash) {
        throw new RepositoryConflictError(
          'Idempotency key reused with a different work order payload',
        );
      }
      return {
        workOrderId: existing.id,
        commandId: existing.command_id,
        productId: existing.product_id,
        bomCode: existing.bom_code,
        targetQuantity: Number(existing.target_quantity),
        dueDate: formatDateOnly(existing.due_date),
        revision: Number(existing.revision),
        status: existing.status,
      };
    }

    return {
      workOrderId: inserted.id,
      commandId: parsed.commandId,
      productId: parsed.productId,
      bomCode: parsed.bomCode,
      targetQuantity: parsed.targetQuantity,
      dueDate: parsed.dueDate,
      revision: Number(inserted.revision),
      status: inserted.status,
    };
  });
}

export interface ListQueryOptions {
  readonly limit?: number;
  readonly offset?: number;
}

export interface ListResult<T> {
  readonly items: readonly T[];
  readonly limit: number;
  readonly offset: number;
}

export interface SalesOrderListItem {
  readonly id: string;
  readonly branchId: string | null;
  readonly customerRef: string;
  readonly commandId: string;
  readonly currency: string;
  readonly subtotalMinor: number;
  readonly discountMinor: number;
  readonly taxMinor: number;
  readonly totalMinor: number;
  readonly status: string;
  readonly revision: number;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface InventoryProductListItem {
  readonly id: string;
  readonly sku: string;
  readonly name: string;
  readonly unitCode: string;
  readonly reorderLevel: number;
  readonly unitPriceMinor: number;
  readonly currency: string;
  readonly isActive: boolean;
  readonly createdAt: string;
}

export interface CrmLeadListItem {
  readonly id: string;
  readonly branchId: string | null;
  readonly state: string;
  readonly revision: number;
  readonly contactRef: string;
  readonly reasonCode: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface PurchaseOrderListItem {
  readonly id: string;
  readonly branchId: string | null;
  readonly supplierRef: string;
  readonly commandId: string;
  readonly currency: string;
  readonly subtotalMinor: number;
  readonly discountMinor: number;
  readonly taxMinor: number;
  readonly totalMinor: number;
  readonly status: string;
  readonly revision: number;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface JournalEntryListItem {
  readonly id: string;
  readonly branchId: string | null;
  readonly commandId: string;
  readonly referenceCode: string;
  readonly postingDate: string;
  readonly currency: string;
  readonly memo: string | null;
  readonly status: string;
  readonly postedAt: string | null;
  readonly createdByUserId: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface EmployeeListItem {
  readonly id: string;
  readonly branchId: string | null;
  readonly employeeCode: string;
  readonly contactRef: string;
  readonly status: string;
  readonly hiredOn: string;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface PayrollRunListItem {
  readonly id: string;
  readonly branchId: string | null;
  readonly commandId: string;
  readonly currency: string;
  readonly periodStart: string;
  readonly periodEnd: string;
  readonly grossMinor: number;
  readonly deductionsMinor: number;
  readonly netMinor: number;
  readonly status: string;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface ProjectTaskListItem {
  readonly id: string;
  readonly projectId: string;
  readonly assigneeEmployeeId: string | null;
  readonly title: string;
  readonly status: string;
  readonly dueDate: string | null;
  readonly revision: number;
  readonly createdAt: string;
  readonly updatedAt: string;
}

interface SalesOrderListRow {
  readonly id: string;
  readonly branch_id: string | null;
  readonly customer_ref: string;
  readonly command_id: string;
  readonly currency_code: string;
  readonly subtotal_minor: string | number;
  readonly discount_minor: string | number;
  readonly tax_minor: string | number;
  readonly total_minor: string | number;
  readonly status: string;
  readonly revision: string | number;
  readonly created_at: string | Date;
  readonly updated_at: string | Date;
}

interface InventoryProductListRow {
  readonly id: string;
  readonly sku: string;
  readonly name: string;
  readonly unit_code: string;
  readonly reorder_level: string | number;
  readonly unit_price_minor: string | number;
  readonly currency: string;
  readonly is_active: boolean;
  readonly created_at: string | Date;
}

interface CrmLeadListRow {
  readonly id: string;
  readonly branch_id: string | null;
  readonly state: string;
  readonly revision: string | number;
  readonly contact_ref: string;
  readonly reason_code: string | null;
  readonly created_at: string | Date;
  readonly updated_at: string | Date;
}

interface PurchaseOrderListRow {
  readonly id: string;
  readonly branch_id: string | null;
  readonly supplier_ref: string;
  readonly command_id: string;
  readonly currency_code: string;
  readonly subtotal_minor: string | number;
  readonly discount_minor: string | number;
  readonly tax_minor: string | number;
  readonly total_minor: string | number;
  readonly status: string;
  readonly revision: string | number;
  readonly created_at: string | Date;
  readonly updated_at: string | Date;
}

interface JournalEntryListRow {
  readonly id: string;
  readonly branch_id: string | null;
  readonly command_id: string;
  readonly reference_code: string;
  readonly entry_date: string | Date;
  readonly currency_code: string;
  readonly memo: string | null;
  readonly status: string;
  readonly posted_at: string | Date | null;
  readonly created_by_user_id: string | null;
  readonly created_at: string | Date;
  readonly updated_at: string | Date;
}

interface EmployeeListRow {
  readonly id: string;
  readonly branch_id: string | null;
  readonly employee_code: string;
  readonly contact_ref: string;
  readonly status: string;
  readonly hired_on: string | Date;
  readonly created_at: string | Date;
  readonly updated_at: string | Date;
}

interface PayrollRunListRow {
  readonly id: string;
  readonly branch_id: string | null;
  readonly command_id: string;
  readonly currency_code: string;
  readonly period_start: string | Date;
  readonly period_end: string | Date;
  readonly gross_minor: string | number;
  readonly deductions_minor: string | number;
  readonly net_minor: string | number;
  readonly status: string;
  readonly created_at: string | Date;
  readonly updated_at: string | Date;
}

interface ProjectTaskListRow {
  readonly id: string;
  readonly project_id: string;
  readonly assignee_employee_id: string | null;
  readonly title: string;
  readonly status: string;
  readonly due_date: string | Date | null;
  readonly revision: string | number;
  readonly created_at: string | Date;
  readonly updated_at: string | Date;
}

const DEFAULT_LIST_LIMIT = 25;
const MIN_LIST_LIMIT = 1;
const MAX_LIST_LIMIT = 100;

function normalizeListOptions(options?: ListQueryOptions): { limit: number; offset: number } {
  const rawLimit = options?.limit;
  const limit =
    typeof rawLimit === 'number' && Number.isFinite(rawLimit)
      ? Math.min(MAX_LIST_LIMIT, Math.max(MIN_LIST_LIMIT, Math.trunc(rawLimit)))
      : DEFAULT_LIST_LIMIT;

  const rawOffset = options?.offset;
  const offset =
    typeof rawOffset === 'number' && Number.isFinite(rawOffset)
      ? Math.max(0, Math.trunc(rawOffset))
      : 0;

  return { limit, offset };
}

function formatTimestamp(value: string | Date): string {
  return typeof value === 'string' ? value : value.toISOString();
}

/**
 * Lists tenant-scoped sales orders inside RLS with bounded LIMIT/OFFSET pagination.
 */
export async function listSalesOrders(
  pool: Pool,
  context: AuthorizedRequestContext,
  options?: ListQueryOptions,
): Promise<ListResult<SalesOrderListItem>> {
  const { limit, offset } = normalizeListOptions(options);
  return withAuthorizedTenant(pool, context, async (client) => {
    const result = await client.query<SalesOrderListRow>(
      `SELECT id, branch_id, customer_ref, command_id, currency_code,
              subtotal_minor, discount_minor, tax_minor, total_minor,
              status, revision, created_at, updated_at
         FROM app.sales_orders
        WHERE tenant_id = $1
        ORDER BY created_at DESC, id DESC
        LIMIT $2 OFFSET $3`,
      [context.tenantId, limit, offset],
    );
    return {
      items: result.rows.map((row) => ({
        id: row.id,
        branchId: row.branch_id,
        customerRef: row.customer_ref,
        commandId: row.command_id,
        currency: row.currency_code,
        subtotalMinor: Number(row.subtotal_minor),
        discountMinor: Number(row.discount_minor),
        taxMinor: Number(row.tax_minor),
        totalMinor: Number(row.total_minor),
        status: row.status,
        revision: Number(row.revision),
        createdAt: formatTimestamp(row.created_at),
        updatedAt: formatTimestamp(row.updated_at),
      })),
      limit,
      offset,
    };
  });
}

/**
 * Lists tenant-scoped inventory products inside RLS with bounded LIMIT/OFFSET pagination.
 */
export async function listInventoryProducts(
  pool: Pool,
  context: AuthorizedRequestContext,
  options?: ListQueryOptions,
): Promise<ListResult<InventoryProductListItem>> {
  const { limit, offset } = normalizeListOptions(options);
  return withAuthorizedTenant(pool, context, async (client) => {
    const result = await client.query<InventoryProductListRow>(
      `SELECT id, sku, name, unit_code, reorder_level,
              unit_price_minor, currency, is_active, created_at
         FROM app.inventory_products
        WHERE tenant_id = $1
        ORDER BY is_active DESC, sku ASC, id ASC
        LIMIT $2 OFFSET $3`,
      [context.tenantId, limit, offset],
    );
    return {
      items: result.rows.map((row) => ({
        id: row.id,
        sku: row.sku,
        name: row.name,
        unitCode: row.unit_code,
        reorderLevel: Number(row.reorder_level),
        unitPriceMinor: Number(row.unit_price_minor),
        currency: row.currency,
        isActive: row.is_active,
        createdAt: formatTimestamp(row.created_at),
      })),
      limit,
      offset,
    };
  });
}

/**
 * Lists tenant-scoped CRM leads inside RLS with bounded LIMIT/OFFSET pagination.
 * Projects opaque contact_ref only (no raw PII).
 */
export async function listCrmLeads(
  pool: Pool,
  context: AuthorizedRequestContext,
  options?: ListQueryOptions,
): Promise<ListResult<CrmLeadListItem>> {
  const { limit, offset } = normalizeListOptions(options);
  return withAuthorizedTenant(pool, context, async (client) => {
    const result = await client.query<CrmLeadListRow>(
      `SELECT id, branch_id, state, revision, contact_ref,
              reason_code, created_at, updated_at
         FROM app.crm_leads
        WHERE tenant_id = $1
        ORDER BY updated_at DESC, id DESC
        LIMIT $2 OFFSET $3`,
      [context.tenantId, limit, offset],
    );
    return {
      items: result.rows.map((row) => ({
        id: row.id,
        branchId: row.branch_id,
        state: row.state,
        revision: Number(row.revision),
        contactRef: row.contact_ref,
        reasonCode: row.reason_code,
        createdAt: formatTimestamp(row.created_at),
        updatedAt: formatTimestamp(row.updated_at),
      })),
      limit,
      offset,
    };
  });
}

/**
 * Lists tenant-scoped purchase orders inside RLS with bounded LIMIT/OFFSET pagination.
 */
export async function listPurchaseOrders(
  pool: Pool,
  context: AuthorizedRequestContext,
  options?: ListQueryOptions,
): Promise<ListResult<PurchaseOrderListItem>> {
  const { limit, offset } = normalizeListOptions(options);
  return withAuthorizedTenant(pool, context, async (client) => {
    const result = await client.query<PurchaseOrderListRow>(
      `SELECT id, branch_id, supplier_ref, command_id, currency_code,
              subtotal_minor, discount_minor, tax_minor, total_minor,
              status, revision, created_at, updated_at
         FROM app.purchase_orders
        WHERE tenant_id = $1
        ORDER BY created_at DESC, id DESC
        LIMIT $2 OFFSET $3`,
      [context.tenantId, limit, offset],
    );
    return {
      items: result.rows.map((row) => ({
        id: row.id,
        branchId: row.branch_id,
        supplierRef: row.supplier_ref,
        commandId: row.command_id,
        currency: row.currency_code,
        subtotalMinor: Number(row.subtotal_minor),
        discountMinor: Number(row.discount_minor),
        taxMinor: Number(row.tax_minor),
        totalMinor: Number(row.total_minor),
        status: row.status,
        revision: Number(row.revision),
        createdAt: formatTimestamp(row.created_at),
        updatedAt: formatTimestamp(row.updated_at),
      })),
      limit,
      offset,
    };
  });
}

/**
 * Lists tenant-scoped journal entries inside RLS with bounded LIMIT/OFFSET pagination.
 */
export async function listJournalEntries(
  pool: Pool,
  context: AuthorizedRequestContext,
  options?: ListQueryOptions,
): Promise<ListResult<JournalEntryListItem>> {
  const { limit, offset } = normalizeListOptions(options);
  return withAuthorizedTenant(pool, context, async (client) => {
    const result = await client.query<JournalEntryListRow>(
      `SELECT id, branch_id, command_id, reference_code, entry_date,
              currency_code, memo, status, posted_at, created_by_user_id,
              created_at, updated_at
         FROM app.journal_entries
        WHERE tenant_id = $1
        ORDER BY entry_date DESC, created_at DESC, id DESC
        LIMIT $2 OFFSET $3`,
      [context.tenantId, limit, offset],
    );
    return {
      items: result.rows.map((row) => ({
        id: row.id,
        branchId: row.branch_id,
        commandId: row.command_id,
        referenceCode: row.reference_code,
        postingDate: formatDateOnly(row.entry_date),
        currency: row.currency_code,
        memo: row.memo,
        status: row.status,
        postedAt: row.posted_at ? formatTimestamp(row.posted_at) : null,
        createdByUserId: row.created_by_user_id,
        createdAt: formatTimestamp(row.created_at),
        updatedAt: formatTimestamp(row.updated_at),
      })),
      limit,
      offset,
    };
  });
}

/**
 * Lists tenant-scoped employees inside RLS with bounded LIMIT/OFFSET pagination.
 * Projects opaque contact_ref only (no raw PII).
 */
export async function listEmployees(
  pool: Pool,
  context: AuthorizedRequestContext,
  options?: ListQueryOptions,
): Promise<ListResult<EmployeeListItem>> {
  const { limit, offset } = normalizeListOptions(options);
  return withAuthorizedTenant(pool, context, async (client) => {
    const result = await client.query<EmployeeListRow>(
      `SELECT id, branch_id, employee_code, contact_ref,
              status, hired_on, created_at, updated_at
         FROM app.employees
        WHERE tenant_id = $1
        ORDER BY status ASC, employee_code ASC, id ASC
        LIMIT $2 OFFSET $3`,
      [context.tenantId, limit, offset],
    );
    return {
      items: result.rows.map((row) => ({
        id: row.id,
        branchId: row.branch_id,
        employeeCode: row.employee_code,
        contactRef: row.contact_ref,
        status: row.status,
        hiredOn: formatDateOnly(row.hired_on),
        createdAt: formatTimestamp(row.created_at),
        updatedAt: formatTimestamp(row.updated_at),
      })),
      limit,
      offset,
    };
  });
}

/**
 * Lists tenant-scoped payroll runs inside RLS with bounded LIMIT/OFFSET pagination.
 */
export async function listPayrollRuns(
  pool: Pool,
  context: AuthorizedRequestContext,
  options?: ListQueryOptions,
): Promise<ListResult<PayrollRunListItem>> {
  const { limit, offset } = normalizeListOptions(options);
  return withAuthorizedTenant(pool, context, async (client) => {
    const result = await client.query<PayrollRunListRow>(
      `SELECT id, branch_id, command_id, currency_code,
              period_start, period_end, gross_minor, deductions_minor,
              net_minor, status, created_at, updated_at
         FROM app.payroll_runs
        WHERE tenant_id = $1
        ORDER BY period_start DESC, period_end DESC, id DESC
        LIMIT $2 OFFSET $3`,
      [context.tenantId, limit, offset],
    );
    return {
      items: result.rows.map((row) => ({
        id: row.id,
        branchId: row.branch_id,
        commandId: row.command_id,
        currency: row.currency_code,
        periodStart: formatDateOnly(row.period_start),
        periodEnd: formatDateOnly(row.period_end),
        grossMinor: Number(row.gross_minor),
        deductionsMinor: Number(row.deductions_minor),
        netMinor: Number(row.net_minor),
        status: row.status,
        createdAt: formatTimestamp(row.created_at),
        updatedAt: formatTimestamp(row.updated_at),
      })),
      limit,
      offset,
    };
  });
}

/**
 * Lists tenant-scoped project tasks inside RLS with bounded LIMIT/OFFSET pagination.
 */
export async function listProjectTasks(
  pool: Pool,
  context: AuthorizedRequestContext,
  options?: ListQueryOptions,
): Promise<ListResult<ProjectTaskListItem>> {
  const { limit, offset } = normalizeListOptions(options);
  return withAuthorizedTenant(pool, context, async (client) => {
    const result = await client.query<ProjectTaskListRow>(
      `SELECT id, project_id, assignee_employee_id, title,
              status, due_date, revision, created_at, updated_at
         FROM app.project_tasks
        WHERE tenant_id = $1
        ORDER BY updated_at DESC, id DESC
        LIMIT $2 OFFSET $3`,
      [context.tenantId, limit, offset],
    );
    return {
      items: result.rows.map((row) => ({
        id: row.id,
        projectId: row.project_id,
        assigneeEmployeeId: row.assignee_employee_id,
        title: row.title,
        status: row.status,
        dueDate: row.due_date ? formatDateOnly(row.due_date) : null,
        revision: Number(row.revision),
        createdAt: formatTimestamp(row.created_at),
        updatedAt: formatTimestamp(row.updated_at),
      })),
      limit,
      offset,
    };
  });
}
