export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? 'http://127.0.0.1:4000').replace(
  /\/+$/,
  '',
);

const DEFAULT_TIMEOUT_MS = 8000;

export interface HealthResponse {
  status: 'ok' | 'ready';
}

export type LeadState = 'new' | 'qualified' | 'disqualified' | 'converted';

export interface AuthSessionUser {
  id?: string;
  email: string;
  fullName?: string;
  role?: string;
}

export interface AuthSessionResponse {
  authenticated?: boolean;
  user?: AuthSessionUser;
  tenantId?: string;
  branchId?: string;
  organizationName?: string;
  branchName?: string;
  planName?: string;
  selectedModules?: string[];
  email?: string;
  fullName?: string;
  role?: string;
}

export interface LogoutResponse {
  ok?: boolean;
  loggedOut?: boolean;
}

export interface SwitchTenantContextRequest {
  tenantId: string;
  branchId?: string;
}

export interface SwitchTenantContextResponse {
  tenantId: string;
  branchId?: string;
}

export interface CrmLeadTransitionRequest {
  leadId: string;
  commandId: string;
  expectedRevision: number;
  toState: LeadState;
  contactRef?: string;
  reasonCode?: string;
}

export interface SalesOrderLineRequest {
  productId: string;
  quantity: number;
  unitPriceMinor: number;
}

export interface CreateSalesOrderRequest {
  commandId: string;
  customerId: string;
  currency?: string;
  lines: SalesOrderLineRequest[];
}

export interface CreateSalesOrderResponse {
  orderId: string;
  status: string;
}

export interface AdjustInventoryStockRequest {
  commandId: string;
  productId: string;
  warehouseId: string;
  deltaQuantity: number;
  reasonCode: string;
}

export interface AdjustInventoryStockResponse {
  ledgerEntryId: string;
  deltaQuantity: number;
}

export interface CreatePurchaseOrderRequest {
  commandId: string;
  supplierName: string;
  warehouseName: string;
  amountMinor: number;
  currency?: string;
  itemsSummary: string;
}

export interface CreatePurchaseOrderResponse {
  purchaseOrderId: string;
  status: string;
}

export interface CreateJournalEntryRequest {
  commandId: string;
  particulars: string;
  accountName: string;
  entryType: 'debit' | 'credit';
  amountMinor: number;
  currency?: string;
}

export interface CreateJournalEntryResponse {
  voucherNo: string;
  status: string;
}

export interface CreateEmployeeRequest {
  commandId: string;
  fullName: string;
  email: string;
  department: string;
  designation: string;
}

export interface CreateEmployeeResponse {
  employeeId: string;
  status: string;
}

export interface CreatePayrollRunRequest {
  commandId: string;
  period: string;
  payDate: string;
  employeeCount: number;
}

export interface CreatePayrollRunResponse {
  payrollRunId: string;
  status: string;
}

export type ProjectTaskState = 'todo' | 'in_progress' | 'review' | 'completed';

export interface TransitionProjectTaskRequest {
  commandId: string;
  taskId: string;
  projectName: string;
  toState: ProjectTaskState;
}

export interface TransitionProjectTaskResponse {
  taskId: string;
  status: ProjectTaskState;
}

export interface PosSaleLineRequest {
  productId: string;
  sku: string;
  quantity: number;
  unitPriceMinor: number;
}

export interface CreatePosSaleRequest {
  commandId: string;
  outletName: string;
  customerName: string;
  discountPercent: number;
  subtotalMinor: number;
  discountMinor: number;
  vatMinor: number;
  totalMinor: number;
  currency?: string;
  note?: string;
  lines: PosSaleLineRequest[];
}

export interface CreatePosSaleResponse {
  invoiceNo: string;
  status: string;
}

export interface CreateEcommerceOrderRequest {
  commandId: string;
  orderId: string;
  customerName: string;
  channel: string;
  paymentMethod: string;
  city: string;
  totalMinor: number;
  currency?: string;
  status: 'Processing' | 'Shipped' | 'Delivered';
}

export interface CreateEcommerceOrderResponse {
  orderId: string;
  status: string;
}

export interface CreateWorkOrderRequest {
  commandId: string;
  product: string;
  sku: string;
  plannedQuantity: number;
  dueDate: string;
  factory: string;
}

export interface CreateWorkOrderResponse {
  workOrderId: string;
  status: string;
}

export interface RequestOptions {
  signal?: AbortSignal;
  timeoutMs?: number;
}

export interface ScopedRequestOptions extends RequestOptions {
  tenantId?: string;
  branchId?: string;
}

export interface PaginationParams extends ScopedRequestOptions {
  page?: number;
  pageSize?: number;
  search?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}

export interface SalesOrderRecord {
  orderId: string;
  customerId: string;
  status: string;
  currency: string;
  totalMinor?: number;
  createdAt?: string;
}

export interface InventoryProductRecord {
  productId: string;
  sku: string;
  name: string;
  warehouseId?: string;
  quantity?: number;
  unitPriceMinor?: number;
  currency?: string;
  status?: string;
}

export interface CrmLeadRecord {
  leadId: string;
  state: LeadState;
  revision: number;
  contactRef?: string;
  reasonCode?: string;
  createdAt?: string;
}

export interface PurchaseOrderRecord {
  purchaseOrderId: string;
  supplierName: string;
  warehouseName: string;
  amountMinor: number;
  currency: string;
  itemsSummary: string;
  status: string;
  createdAt?: string;
}

export interface JournalEntryRecord {
  voucherNo: string;
  particulars: string;
  accountName: string;
  entryType: 'debit' | 'credit';
  amountMinor: number;
  currency: string;
  status: string;
  createdAt?: string;
}

export interface EmployeeRecord {
  employeeId: string;
  fullName: string;
  email: string;
  department: string;
  designation: string;
  status: string;
  createdAt?: string;
}

export interface PayrollRunRecord {
  payrollRunId: string;
  period: string;
  payDate: string;
  employeeCount: number;
  status: string;
  createdAt?: string;
}

export interface ProjectTaskRecord {
  taskId: string;
  projectName: string;
  status: ProjectTaskState;
  createdAt?: string;
}

interface ApiErrorPayload {
  error?: {
    code?: unknown;
    message?: unknown;
    requestId?: unknown;
  };
}

const SAFE_ERROR_MESSAGES: Record<number, string> = {
  400: 'Request is invalid.',
  401: 'Authentication is required.',
  403: 'You do not have access to this action.',
  404: 'Resource not found.',
  408: 'Request timed out. Please try again.',
  413: 'Request payload is too large.',
  429: 'Too many requests. Try again later.',
  503: 'Service is temporarily unavailable.',
  504: 'Request timed out. Please try again.',
};

const SAFE_ERROR_CODE_PATTERN = /^[A-Z][A-Z0-9_]{1,63}$/;
const SAFE_REQUEST_ID_PATTERN = /^[A-Za-z0-9-]{8,128}$/;

function redactErrorMessage(status: number, rawMessage: unknown): string {
  const fallback = SAFE_ERROR_MESSAGES[status] ?? 'An unexpected error occurred.';
  if (typeof rawMessage !== 'string') return fallback;
  const trimmed = rawMessage.trim();
  if (!trimmed || trimmed.length > 200) return fallback;
  // Never surface stack traces, HTML, SQL details, or secrets in client errors.
  if (
    /[<>]|stack|select\s+|insert\s+|update\s+|delete\s+|password|secret|token|cookie/i.test(trimmed)
  ) {
    return fallback;
  }
  return trimmed;
}

function sanitizeCode(rawCode: unknown, status: number): string {
  if (typeof rawCode === 'string' && SAFE_ERROR_CODE_PATTERN.test(rawCode)) {
    return rawCode;
  }
  if (status === 401) return 'AUTHENTICATION_REQUIRED';
  if (status === 403) return 'FORBIDDEN';
  if (status === 404) return 'NOT_FOUND';
  if (status === 408 || status === 504) return 'REQUEST_TIMEOUT';
  if (status === 429) return 'RATE_LIMITED';
  if (status === 503) return 'UNAVAILABLE';
  if (status >= 400 && status < 500) return 'INVALID_REQUEST';
  return 'INTERNAL_ERROR';
}

function sanitizeRequestId(rawId: unknown, fallback: string): string {
  if (typeof rawId === 'string' && SAFE_REQUEST_ID_PATTERN.test(rawId)) {
    return rawId;
  }
  return fallback;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly requestId: string;

  constructor(options: { status: number; code: string; requestId: string; message: string }) {
    super(redactErrorMessage(options.status, options.message));
    this.name = 'ApiError';
    this.status = options.status;
    this.code = sanitizeCode(options.code, options.status);
    this.requestId = options.requestId;
  }
}

interface InternalRequestInit extends Omit<RequestInit, 'signal'> {
  signal?: AbortSignal | undefined;
  timeoutMs?: number | undefined;
}

function buildScopeHeaders(options?: ScopedRequestOptions): Record<string, string> {
  const headers: Record<string, string> = {};
  if (options?.tenantId) headers['x-tenant-id'] = options.tenantId;
  if (options?.branchId) headers['x-branch-id'] = options.branchId;
  return headers;
}

function buildListQuery(params?: PaginationParams): string {
  if (!params) return '';
  const search = new URLSearchParams();
  if (typeof params.page === 'number' && Number.isFinite(params.page)) {
    search.set('page', String(params.page));
  }
  if (typeof params.pageSize === 'number' && Number.isFinite(params.pageSize)) {
    search.set('pageSize', String(params.pageSize));
  }
  if (typeof params.search === 'string' && params.search.trim().length > 0) {
    search.set('search', params.search.trim());
  }
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

function listPaginated<T>(path: string, options?: PaginationParams): Promise<PaginatedResponse<T>> {
  return requestJson<PaginatedResponse<T>>(`${path}${buildListQuery(options)}`, {
    method: 'GET',
    headers: buildScopeHeaders(options),
    signal: options?.signal,
    timeoutMs: options?.timeoutMs,
  });
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException
    ? error.name === 'AbortError'
    : error instanceof Error && error.name === 'AbortError';
}

async function requestJson<T>(path: string, init: InternalRequestInit = {}): Promise<T> {
  const {
    timeoutMs = DEFAULT_TIMEOUT_MS,
    headers: initHeaders,
    signal: callerSignal,
    ...rest
  } = init;
  const requestId = crypto.randomUUID();
  const controller = new AbortController();
  let timedOut = false;

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const onCallerAbort = () => controller.abort();
  if (callerSignal) {
    if (callerSignal.aborted) {
      controller.abort();
    } else {
      callerSignal.addEventListener('abort', onCallerAbort, { once: true });
    }
  }

  const headers = new Headers(initHeaders);
  headers.set('Accept', 'application/json');
  if (rest.body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }
  headers.set('X-Request-ID', requestId);

  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;

  try {
    const response = await fetch(url, {
      ...rest,
      headers,
      credentials: 'include',
      signal: controller.signal,
    });

    const responseRequestId = sanitizeRequestId(response.headers.get('x-request-id'), requestId);

    let payload: unknown = null;
    const rawText = await response.text();
    if (rawText) {
      try {
        payload = JSON.parse(rawText) as unknown;
      } catch {
        if (!response.ok) {
          throw new ApiError({
            status: response.status,
            code: sanitizeCode(undefined, response.status),
            requestId: responseRequestId,
            message: SAFE_ERROR_MESSAGES[response.status] ?? 'An unexpected error occurred.',
          });
        }
        throw new ApiError({
          status: 502,
          code: 'INVALID_RESPONSE',
          requestId: responseRequestId,
          message: 'Received an invalid response from the server.',
        });
      }
    }

    if (!response.ok) {
      const errorEnvelope =
        payload && typeof payload === 'object' ? (payload as ApiErrorPayload).error : undefined;
      throw new ApiError({
        status: response.status,
        code: sanitizeCode(errorEnvelope?.code, response.status),
        requestId: sanitizeRequestId(errorEnvelope?.requestId, responseRequestId),
        message: redactErrorMessage(response.status, errorEnvelope?.message),
      });
    }

    return payload as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (isAbortError(error)) {
      throw new ApiError({
        status: timedOut ? 408 : 0,
        code: timedOut ? 'REQUEST_TIMEOUT' : 'REQUEST_ABORTED',
        requestId,
        message: timedOut ? 'Request timed out. Please try again.' : 'Request was cancelled.',
      });
    }
    throw new ApiError({
      status: 0,
      code: 'NETWORK_ERROR',
      requestId,
      message: 'Unable to reach the server. Please check your connection.',
    });
  } finally {
    clearTimeout(timer);
    if (callerSignal) {
      callerSignal.removeEventListener('abort', onCallerAbort);
    }
  }
}

export function fetchApiHealth(options?: RequestOptions): Promise<HealthResponse> {
  return requestJson<HealthResponse>('/health', {
    method: 'GET',
    signal: options?.signal,
    timeoutMs: options?.timeoutMs,
  });
}

export function apiLogin(
  email: string,
  password: string,
  options?: RequestOptions,
): Promise<AuthSessionResponse> {
  return requestJson<AuthSessionResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
    signal: options?.signal,
    timeoutMs: options?.timeoutMs,
  });
}

export function apiLogout(options?: RequestOptions): Promise<LogoutResponse> {
  return requestJson<LogoutResponse>('/auth/logout', {
    method: 'POST',
    signal: options?.signal,
    timeoutMs: options?.timeoutMs,
  });
}

export function apiFetchSession(options?: RequestOptions): Promise<AuthSessionResponse> {
  return requestJson<AuthSessionResponse>('/auth/session', {
    method: 'GET',
    signal: options?.signal,
    timeoutMs: options?.timeoutMs,
  });
}

export function apiSwitchContext(
  tenantId: string,
  branchId?: string,
  options?: RequestOptions,
): Promise<SwitchTenantContextResponse> {
  const payload: SwitchTenantContextRequest = branchId ? { tenantId, branchId } : { tenantId };
  return switchTenantContext(payload, options);
}

export function switchTenantContext(
  payload: SwitchTenantContextRequest,
  options?: RequestOptions,
): Promise<SwitchTenantContextResponse> {
  return requestJson<SwitchTenantContextResponse>('/v1/auth/switch-context', {
    method: 'POST',
    body: JSON.stringify(payload),
    signal: options?.signal,
    timeoutMs: options?.timeoutMs,
  });
}

export function apiTransitionCrmLead(
  payload: CrmLeadTransitionRequest,
  options?: ScopedRequestOptions,
): Promise<unknown> {
  return transitionCrmLead(payload, options);
}

export function transitionCrmLead(
  payload: CrmLeadTransitionRequest,
  options?: ScopedRequestOptions,
): Promise<unknown> {
  return requestJson<unknown>('/v1/crm/leads/transition', {
    method: 'POST',
    headers: buildScopeHeaders(options),
    body: JSON.stringify(payload),
    signal: options?.signal,
    timeoutMs: options?.timeoutMs,
  });
}

export function apiCreateSalesOrder(
  payload: CreateSalesOrderRequest,
  options?: ScopedRequestOptions,
): Promise<CreateSalesOrderResponse> {
  return createSalesOrder(payload, options);
}

export function createSalesOrder(
  payload: CreateSalesOrderRequest,
  options?: ScopedRequestOptions,
): Promise<CreateSalesOrderResponse> {
  return requestJson<CreateSalesOrderResponse>('/v1/sales/orders', {
    method: 'POST',
    headers: buildScopeHeaders(options),
    body: JSON.stringify({
      ...payload,
      currency: payload.currency ?? 'BDT',
    }),
    signal: options?.signal,
    timeoutMs: options?.timeoutMs,
  });
}

export function apiAdjustInventory(
  payload: AdjustInventoryStockRequest,
  options?: ScopedRequestOptions,
): Promise<AdjustInventoryStockResponse> {
  return adjustInventoryStock(payload, options);
}

export function adjustInventoryStock(
  payload: AdjustInventoryStockRequest,
  options?: ScopedRequestOptions,
): Promise<AdjustInventoryStockResponse> {
  return requestJson<AdjustInventoryStockResponse>('/v1/inventory/adjust', {
    method: 'POST',
    headers: buildScopeHeaders(options),
    body: JSON.stringify(payload),
    signal: options?.signal,
    timeoutMs: options?.timeoutMs,
  });
}

export function apiCreatePurchaseOrder(
  payload: CreatePurchaseOrderRequest,
  options?: ScopedRequestOptions,
): Promise<CreatePurchaseOrderResponse> {
  return createPurchaseOrder(payload, options);
}

export function createPurchaseOrder(
  payload: CreatePurchaseOrderRequest,
  options?: ScopedRequestOptions,
): Promise<CreatePurchaseOrderResponse> {
  return requestJson<CreatePurchaseOrderResponse>('/v1/procurement/purchase-orders', {
    method: 'POST',
    headers: buildScopeHeaders(options),
    body: JSON.stringify({
      ...payload,
      currency: payload.currency ?? 'BDT',
    }),
    signal: options?.signal,
    timeoutMs: options?.timeoutMs,
  });
}

export function apiCreateJournalEntry(
  payload: CreateJournalEntryRequest,
  options?: ScopedRequestOptions,
): Promise<CreateJournalEntryResponse> {
  return createJournalEntry(payload, options);
}

export function createJournalEntry(
  payload: CreateJournalEntryRequest,
  options?: ScopedRequestOptions,
): Promise<CreateJournalEntryResponse> {
  return requestJson<CreateJournalEntryResponse>('/v1/finance/journal-entries', {
    method: 'POST',
    headers: buildScopeHeaders(options),
    body: JSON.stringify({
      ...payload,
      currency: payload.currency ?? 'BDT',
    }),
    signal: options?.signal,
    timeoutMs: options?.timeoutMs,
  });
}

export function apiCreateEmployee(
  payload: CreateEmployeeRequest,
  options?: ScopedRequestOptions,
): Promise<CreateEmployeeResponse> {
  return createEmployee(payload, options);
}

export function createEmployee(
  payload: CreateEmployeeRequest,
  options?: ScopedRequestOptions,
): Promise<CreateEmployeeResponse> {
  return requestJson<CreateEmployeeResponse>('/v1/hr/employees', {
    method: 'POST',
    headers: buildScopeHeaders(options),
    body: JSON.stringify(payload),
    signal: options?.signal,
    timeoutMs: options?.timeoutMs,
  });
}

export function apiCreatePayrollRun(
  payload: CreatePayrollRunRequest,
  options?: ScopedRequestOptions,
): Promise<CreatePayrollRunResponse> {
  return createPayrollRun(payload, options);
}

export function createPayrollRun(
  payload: CreatePayrollRunRequest,
  options?: ScopedRequestOptions,
): Promise<CreatePayrollRunResponse> {
  return requestJson<CreatePayrollRunResponse>('/v1/payroll/runs', {
    method: 'POST',
    headers: buildScopeHeaders(options),
    body: JSON.stringify(payload),
    signal: options?.signal,
    timeoutMs: options?.timeoutMs,
  });
}

export function apiTransitionProjectTask(
  payload: TransitionProjectTaskRequest,
  options?: ScopedRequestOptions,
): Promise<TransitionProjectTaskResponse> {
  return transitionProjectTask(payload, options);
}

export function transitionProjectTask(
  payload: TransitionProjectTaskRequest,
  options?: ScopedRequestOptions,
): Promise<TransitionProjectTaskResponse> {
  return requestJson<TransitionProjectTaskResponse>('/v1/projects/tasks/transition', {
    method: 'POST',
    headers: buildScopeHeaders(options),
    body: JSON.stringify(payload),
    signal: options?.signal,
    timeoutMs: options?.timeoutMs,
  });
}

export function apiCreatePosSale(
  payload: CreatePosSaleRequest,
  options?: ScopedRequestOptions,
): Promise<CreatePosSaleResponse> {
  return createPosSale(payload, options);
}

export function createPosSale(
  payload: CreatePosSaleRequest,
  options?: ScopedRequestOptions,
): Promise<CreatePosSaleResponse> {
  return requestJson<CreatePosSaleResponse>('/v1/pos/sales', {
    method: 'POST',
    headers: buildScopeHeaders(options),
    body: JSON.stringify({
      ...payload,
      currency: payload.currency ?? 'BDT',
    }),
    signal: options?.signal,
    timeoutMs: options?.timeoutMs,
  });
}

export function apiCreateEcommerceOrder(
  payload: CreateEcommerceOrderRequest,
  options?: ScopedRequestOptions,
): Promise<CreateEcommerceOrderResponse> {
  return createEcommerceOrder(payload, options);
}

export function createEcommerceOrder(
  payload: CreateEcommerceOrderRequest,
  options?: ScopedRequestOptions,
): Promise<CreateEcommerceOrderResponse> {
  return requestJson<CreateEcommerceOrderResponse>('/v1/ecommerce/orders', {
    method: 'POST',
    headers: buildScopeHeaders(options),
    body: JSON.stringify({
      ...payload,
      currency: payload.currency ?? 'BDT',
    }),
    signal: options?.signal,
    timeoutMs: options?.timeoutMs,
  });
}

export function apiCreateWorkOrder(
  payload: CreateWorkOrderRequest,
  options?: ScopedRequestOptions,
): Promise<CreateWorkOrderResponse> {
  return createWorkOrder(payload, options);
}

export function createWorkOrder(
  payload: CreateWorkOrderRequest,
  options?: ScopedRequestOptions,
): Promise<CreateWorkOrderResponse> {
  return requestJson<CreateWorkOrderResponse>('/v1/manufacturing/work-orders', {
    method: 'POST',
    headers: buildScopeHeaders(options),
    body: JSON.stringify(payload),
    signal: options?.signal,
    timeoutMs: options?.timeoutMs,
  });
}

export function apiListSalesOrders(
  options?: PaginationParams,
): Promise<PaginatedResponse<SalesOrderRecord>> {
  return listPaginated<SalesOrderRecord>('/v1/sales/orders', options);
}

export function apiListInventoryProducts(
  options?: PaginationParams,
): Promise<PaginatedResponse<InventoryProductRecord>> {
  return listPaginated<InventoryProductRecord>('/v1/inventory/products', options);
}

export function apiListCrmLeads(
  options?: PaginationParams,
): Promise<PaginatedResponse<CrmLeadRecord>> {
  return listPaginated<CrmLeadRecord>('/v1/crm/leads', options);
}

export function apiListPurchaseOrders(
  options?: PaginationParams,
): Promise<PaginatedResponse<PurchaseOrderRecord>> {
  return listPaginated<PurchaseOrderRecord>('/v1/procurement/purchase-orders', options);
}

export function apiListJournalEntries(
  options?: PaginationParams,
): Promise<PaginatedResponse<JournalEntryRecord>> {
  return listPaginated<JournalEntryRecord>('/v1/finance/journal-entries', options);
}

export function apiListEmployees(
  options?: PaginationParams,
): Promise<PaginatedResponse<EmployeeRecord>> {
  return listPaginated<EmployeeRecord>('/v1/hr/employees', options);
}

export function apiListPayrollRuns(
  options?: PaginationParams,
): Promise<PaginatedResponse<PayrollRunRecord>> {
  return listPaginated<PayrollRunRecord>('/v1/payroll/runs', options);
}

export function apiListProjectTasks(
  options?: PaginationParams,
): Promise<PaginatedResponse<ProjectTaskRecord>> {
  return listPaginated<ProjectTaskRecord>('/v1/projects/tasks', options);
}
