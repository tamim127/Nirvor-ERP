import { z } from 'zod';
import { isBalancedJournalEntry } from './money.js';

export const requestIdSchema = z.string().uuid();
export const tenantIdSchema = z.string().uuid();
export const errorResponseSchema = z
  .object({
    error: z.object({ code: z.string(), message: z.string(), requestId: requestIdSchema }),
  })
  .strict();
export type ErrorResponse = z.infer<typeof errorResponseSchema>;
export const healthResponseSchema = z.object({ status: z.enum(['ok', 'ready']) }).strict();
export type HealthResponse = z.infer<typeof healthResponseSchema>;

// Shape validation is not authorization. Only a trusted application boundary may
// construct this context after authenticating membership and action permissions.
export interface AuthorizedTenantContext {
  readonly tenantId: string;
}

export interface AuthorizedRequestContext extends AuthorizedTenantContext {
  readonly userId: string;
  readonly branchId: string;
  readonly permissions: ReadonlySet<string>;
}

export const sessionTokenSchema = z.string().regex(/^[A-Za-z0-9_-]{32,256}$/);
export const emailSchema = z.string().trim().toLowerCase().email().max(320);
export const loginRequestSchema = z
  .object({ email: emailSchema, password: z.string().min(12).max(256) })
  .strict();
export const sessionResponseSchema = z
  .object({ userId: z.string().uuid(), tenantIds: z.array(z.string().uuid()) })
  .strict();

export const configurationSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  API_HOST: z.enum(['127.0.0.1', '0.0.0.0']).default('127.0.0.1'),
  API_PORT: z.coerce.number().int().min(1024).max(65535).default(4000),
  DATABASE_URL: z
    .string()
    .url()
    .refine((value) => {
      const url = new URL(value);
      return (
        ['postgres:', 'postgresql:'].includes(url.protocol) && !!url.username && !!url.password
      );
    }),
  DB_POOL_MAX: z.coerce.number().int().min(1).max(20).default(5),
  DB_TIMEOUT_MS: z.coerce.number().int().min(100).max(10000).default(2000),
  API_REQUEST_TIMEOUT_MS: z.coerce.number().int().min(100).max(30000).default(5000),
  API_MAX_INFLIGHT: z.coerce.number().int().min(1).max(200).default(32),
  API_RATE_LIMIT: z.coerce.number().int().min(1).max(10000).default(120),
  API_RATE_WINDOW_MS: z.coerce.number().int().min(100).max(3600000).default(60000),
});
export type Configuration = z.infer<typeof configurationSchema>;

export function readConfiguration(env: Record<string, string | undefined>): Configuration {
  const parsed = configurationSchema.safeParse(env);
  if (!parsed.success) {
    const fields = [...new Set(parsed.error.issues.map((issue) => issue.path.join('.')))];
    // Never interpolate Zod input or connection strings into diagnostics.
    throw new Error(`Invalid configuration fields: ${fields.join(', ')}`);
  }
  return parsed.data;
}

// ============================================================================
// ERP Core Contracts (strict, fail-closed, minor-units money)
// ============================================================================

export const PERMISSION_CODES = [
  'auth.session.read',
  'tenant.branch.read',
  'crm.lead.create',
  'crm.lead.read',
  'crm.lead.transition',
  'crm.lead.convert',
  'sales.order.create',
  'sales.order.read',
  'inventory.stock.read',
  'inventory.stock.adjust',
  'procurement.po.read',
  'procurement.po.create',
  'finance.journal.read',
  'finance.journal.create',
  'hr.employee.read',
  'hr.employee.create',
  'payroll.run.read',
  'payroll.run.create',
  'project.task.read',
  'project.task.transition',
  'pos.sale.create',
  'ecommerce.order.create',
  'manufacturing.wo.create',
  'org.branch.create',
  'admin.tenant.read',
  'admin.tenant.update',
  'audit.event.read',
] as const;

export const permissionCodeSchema = z.enum(PERMISSION_CODES);
export type PermissionCode = z.infer<typeof permissionCodeSchema>;

export const branchIdSchema = z.string().uuid();
export const entityIdentifierSchema = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_.:-]{7,127}$/);
export const reasonCodeSchema = z.string().regex(/^[a-z][a-z0-9_.-]{2,63}$/);
export const currencyCodeSchema = z.string().regex(/^[A-Z]{3}$/);

export const switchContextRequestSchema = z
  .object({
    tenantId: tenantIdSchema,
    branchId: branchIdSchema,
  })
  .strict();
export type SwitchContextRequest = z.infer<typeof switchContextRequestSchema>;

export const sessionSummarySchema = z
  .object({
    userId: z.string().uuid(),
    activeTenantId: tenantIdSchema,
    activeBranchId: branchIdSchema,
    tenantIds: z.array(tenantIdSchema).min(1).max(100),
    permissions: z.array(permissionCodeSchema).max(100),
    expiresAt: z.iso.datetime(),
  })
  .strict();
export type SessionSummary = z.infer<typeof sessionSummarySchema>;

export const minorUnitsMoneySchema = z
  .object({
    amountMinor: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
    currency: currencyCodeSchema.default('BDT'),
  })
  .strict();
export type MinorUnitsMoney = z.infer<typeof minorUnitsMoneySchema>;

export const paginationQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).max(10000).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(20),
    search: z.string().trim().min(1).max(120).optional(),
  })
  .strict();
export type PaginationQuery = z.infer<typeof paginationQuerySchema>;

export function paginatedResultSchema<TItem extends z.ZodTypeAny>(itemSchema: TItem) {
  return z
    .object({
      items: z.array(itemSchema),
      page: z.number().int().min(1),
      pageSize: z.number().int().min(1).max(100),
      total: z.number().int().min(0),
    })
    .strict();
}

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
}

export const LEAD_STATES = ['new', 'qualified', 'disqualified', 'converted'] as const;
export const leadStateSchema = z.enum(LEAD_STATES);
export type LeadStateContract = z.infer<typeof leadStateSchema>;

export const crmLeadTransitionRequestSchema = z
  .object({
    leadId: entityIdentifierSchema,
    commandId: entityIdentifierSchema,
    expectedRevision: z
      .number()
      .int()
      .min(0)
      .max(Number.MAX_SAFE_INTEGER - 1),
    toState: leadStateSchema,
    contactRef: entityIdentifierSchema.optional(),
    reasonCode: reasonCodeSchema.optional(),
  })
  .strict();
export type CrmLeadTransitionRequest = z.infer<typeof crmLeadTransitionRequestSchema>;

export const salesOrderLineRequestSchema = z
  .object({
    productId: entityIdentifierSchema,
    quantity: z.number().int().min(1).max(1_000_000),
    unitPriceMinor: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
  })
  .strict();
export type SalesOrderLineRequest = z.infer<typeof salesOrderLineRequestSchema>;

export const salesOrderCreateRequestSchema = z
  .object({
    commandId: entityIdentifierSchema,
    customerId: entityIdentifierSchema,
    currency: currencyCodeSchema.default('BDT'),
    lines: z.array(salesOrderLineRequestSchema).min(1).max(200),
  })
  .strict();
export type SalesOrderCreateRequest = z.infer<typeof salesOrderCreateRequestSchema>;

export {
  calculateLineTotalMinor,
  calculateSalesOrderTotals,
  calculateTaxMinorBasisPoints,
  isBalancedJournalEntry,
} from './money.js';
export type {
  JournalLineAmountInput,
  SalesOrderLineAmountInput,
  SalesOrderTotals,
} from './money.js';

export const inventoryAdjustRequestSchema = z
  .object({
    commandId: entityIdentifierSchema,
    productId: entityIdentifierSchema,
    warehouseId: entityIdentifierSchema,
    deltaQuantity: z
      .number()
      .int()
      .min(-1_000_000)
      .max(1_000_000)
      .refine((value) => value !== 0, { message: 'deltaQuantity must be non-zero' }),
    reasonCode: reasonCodeSchema,
  })
  .strict();
export type InventoryAdjustRequest = z.infer<typeof inventoryAdjustRequestSchema>;

// ============================================================================
// Core ERP Extension Contracts (Purchasing, Accounting, HR/Payroll, Projects, Dashboard)
// ============================================================================

export const purchaseOrderLineRequestSchema = z
  .object({
    productId: entityIdentifierSchema,
    quantity: z.number().int().min(1).max(1_000_000),
    unitCostMinor: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
  })
  .strict();
export type PurchaseOrderLineRequest = z.infer<typeof purchaseOrderLineRequestSchema>;

export const purchaseOrderCreateRequestSchema = z
  .object({
    commandId: entityIdentifierSchema,
    supplierId: entityIdentifierSchema,
    currency: currencyCodeSchema.default('BDT'),
    expectedRevision: z
      .number()
      .int()
      .min(0)
      .max(Number.MAX_SAFE_INTEGER - 1)
      .optional(),
    lines: z.array(purchaseOrderLineRequestSchema).min(1).max(200),
  })
  .strict();
export type PurchaseOrderCreateRequest = z.infer<typeof purchaseOrderCreateRequestSchema>;

export const accountCodeSchema = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_.:-]{1,63}$/);

export const journalLineRequestSchema = z
  .object({
    accountCode: accountCodeSchema,
    debitMinor: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
    creditMinor: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
    memo: z.string().trim().min(1).max(200).optional(),
  })
  .strict()
  .refine((line) => line.debitMinor > 0 !== line.creditMinor > 0, {
    message:
      'Each journal line must have either debitMinor or creditMinor > 0, not both or neither',
  });
export type JournalLineRequest = z.infer<typeof journalLineRequestSchema>;

export const journalEntryCreateRequestSchema = z
  .object({
    commandId: entityIdentifierSchema,
    postingDate: z.iso.date(),
    reference: entityIdentifierSchema.optional(),
    currency: currencyCodeSchema.default('BDT'),
    description: z.string().trim().min(1).max(240).optional(),
    lines: z.array(journalLineRequestSchema).min(2).max(200),
  })
  .strict()
  .refine((entry) => isBalancedJournalEntry(entry.lines), {
    message: 'Journal entry must be balanced (total debits must equal total credits)',
  });
export type JournalEntryCreateRequest = z.infer<typeof journalEntryCreateRequestSchema>;

export const employeeCodeSchema = z.string().regex(/^[A-Z0-9][A-Z0-9_-]{2,31}$/);
export const orgCodeSchema = z.string().regex(/^[a-z][a-z0-9_.-]{1,63}$/);

export const employeeCreateRequestSchema = z
  .object({
    commandId: entityIdentifierSchema,
    employeeCode: employeeCodeSchema,
    contactRef: entityIdentifierSchema,
    departmentCode: orgCodeSchema,
    designationCode: orgCodeSchema,
    branchId: branchIdSchema,
    joinedDate: z.iso.date(),
  })
  .strict();
export type EmployeeCreateRequest = z.infer<typeof employeeCreateRequestSchema>;

export const payrollPeriodSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);

export const payrollRunCreateRequestSchema = z
  .object({
    commandId: entityIdentifierSchema,
    period: payrollPeriodSchema,
    currency: currencyCodeSchema.default('BDT'),
    grossMinor: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
    deductionMinor: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
    netMinor: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
    employeeCount: z.number().int().min(1).max(100_000),
  })
  .strict()
  .refine((run) => BigInt(run.grossMinor) - BigInt(run.deductionMinor) === BigInt(run.netMinor), {
    message: 'netMinor must equal grossMinor minus deductionMinor',
  });
export type PayrollRunCreateRequest = z.infer<typeof payrollRunCreateRequestSchema>;

export const PROJECT_TASK_STATUSES = [
  'todo',
  'in_progress',
  'blocked',
  'in_review',
  'done',
  'cancelled',
] as const;
export const projectTaskStatusSchema = z.enum(PROJECT_TASK_STATUSES);
export type ProjectTaskStatus = z.infer<typeof projectTaskStatusSchema>;

export const projectTaskTransitionRequestSchema = z
  .object({
    taskId: entityIdentifierSchema,
    commandId: entityIdentifierSchema,
    expectedRevision: z
      .number()
      .int()
      .min(0)
      .max(Number.MAX_SAFE_INTEGER - 1),
    nextStatus: projectTaskStatusSchema,
    reasonCode: reasonCodeSchema.optional(),
  })
  .strict();
export type ProjectTaskTransitionRequest = z.infer<typeof projectTaskTransitionRequestSchema>;

export const dashboardSummarySchema = z
  .object({
    tenantId: tenantIdSchema,
    branchId: branchIdSchema,
    currency: currencyCodeSchema.default('BDT'),
    asOf: z.iso.datetime(),
    openLeadCount: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
    openSalesOrderCount: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
    salesTotalMinor: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
    openPurchaseOrderCount: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
    lowStockSkuCount: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
    activeEmployeeCount: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
    activeProjectTaskCount: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
    unbalancedJournalCount: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
  })
  .strict();
export type DashboardSummary = z.infer<typeof dashboardSummarySchema>;

// ============================================================================
// Slice 5 Extension Contracts (POS, E-Commerce, Manufacturing, Org, Platform Admin)
// ============================================================================

export const POS_PAYMENT_METHODS = ['cash', 'card', 'bkash', 'nagad', 'bank'] as const;
export const posPaymentMethodSchema = z.enum(POS_PAYMENT_METHODS);
export type PosPaymentMethod = z.infer<typeof posPaymentMethodSchema>;

export const shortCodeSchema = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_.:-]{1,63}$/);

export const posSaleCreateRequestSchema = z
  .object({
    commandId: entityIdentifierSchema,
    registerCode: shortCodeSchema,
    paymentMethod: posPaymentMethodSchema,
    totalMinor: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
    currency: currencyCodeSchema.default('BDT'),
  })
  .strict();
export type PosSaleCreateRequest = z.infer<typeof posSaleCreateRequestSchema>;

export const ECOMMERCE_CHANNELS = ['web', 'facebook', 'marketplace'] as const;
export const ecommerceChannelSchema = z.enum(ECOMMERCE_CHANNELS);
export type EcommerceChannel = z.infer<typeof ecommerceChannelSchema>;

export const ecommerceOrderCreateRequestSchema = z
  .object({
    commandId: entityIdentifierSchema,
    channel: ecommerceChannelSchema,
    courierCode: shortCodeSchema.optional(),
    totalMinor: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
    currency: currencyCodeSchema.default('BDT'),
  })
  .strict();
export type EcommerceOrderCreateRequest = z.infer<typeof ecommerceOrderCreateRequestSchema>;

export const workOrderCreateRequestSchema = z
  .object({
    commandId: entityIdentifierSchema,
    bomCode: shortCodeSchema,
    productId: z.string().uuid(),
    targetQuantity: z.number().int().min(1).max(Number.MAX_SAFE_INTEGER),
    dueDate: z.iso.date(),
  })
  .strict();
export type WorkOrderCreateRequest = z.infer<typeof workOrderCreateRequestSchema>;

export const branchCreateRequestSchema = z
  .object({
    code: shortCodeSchema,
    name: z.string().trim().min(1).max(120),
    city: z.string().trim().min(1).max(80),
    isHeadOffice: z.boolean().optional(),
  })
  .strict();
export type BranchCreateRequest = z.infer<typeof branchCreateRequestSchema>;

export const TENANT_LIFECYCLE_STATUSES = ['trial', 'active', 'suspended', 'closed'] as const;
export const tenantLifecycleStatusSchema = z.enum(TENANT_LIFECYCLE_STATUSES);
export type TenantLifecycleStatus = z.infer<typeof tenantLifecycleStatusSchema>;

export const tenantLifecycleUpdateRequestSchema = z
  .object({
    tenantId: tenantIdSchema,
    nextStatus: tenantLifecycleStatusSchema,
    reasonCode: reasonCodeSchema,
  })
  .strict();
export type TenantLifecycleUpdateRequest = z.infer<typeof tenantLifecycleUpdateRequestSchema>;
