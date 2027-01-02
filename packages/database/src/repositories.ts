import { createHash, randomUUID } from 'node:crypto';
import {
  calculateLineTotalMinor,
  calculateSalesOrderTotals,
  crmLeadTransitionRequestSchema,
  inventoryAdjustRequestSchema,
  leadStateSchema,
  permissionCodeSchema,
  salesOrderCreateRequestSchema,
  type AuthorizedRequestContext,
  type CrmLeadTransitionRequest,
  type InventoryAdjustRequest,
  type LeadStateContract,
  type PermissionCode,
  type SalesOrderCreateRequest,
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
