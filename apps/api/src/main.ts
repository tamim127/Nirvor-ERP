import { readConfiguration } from '@nirvor/contracts';
import {
  appendInventoryAdjustment,
  authenticateUser,
  createEcommerceOrderRecord,
  createEmployeeRecord,
  createJournalEntryRecord,
  createPayrollRunRecord,
  createPool,
  createPosSaleRecord,
  createPurchaseOrderRecord,
  createSalesOrderRecord,
  createSession,
  createWorkOrderRecord,
  listCrmLeads,
  listEmployees,
  listInventoryProducts,
  listJournalEntries,
  listPayrollRuns,
  listProjectTasks,
  listPurchaseOrders,
  listSalesOrders,
  resolveAuthorizedContext,
  resolveSession,
  resolveTenantPermissions,
  revokeSession,
  transitionCrmLeadRecord,
  transitionProjectTaskRecord,
} from '@nirvor/database';
import {
  createApp,
  type AuthPort,
  type CrmLeadTransitionPort,
  type ErpPorts,
  type InventoryAdjustPort,
  type SalesOrderCreatePort,
} from './app.js';

try {
  const config = readConfiguration(process.env);
  const pool = createPool({
    connectionString: config.DATABASE_URL,
    max: config.DB_POOL_MAX,
    timeoutMs: config.DB_TIMEOUT_MS,
  });
  const auth: AuthPort = {
    authenticate: (email, password) => authenticateUser(pool, email, password),
    createSession: async (userId) => createSession(pool, userId),
    resolveSession: (token) => resolveSession(pool, token),
    resolveContext: (token, tenantId, branchId) =>
      resolveAuthorizedContext(pool, token, tenantId, branchId),
    resolvePermissions: (userId, tenantId, branchId) =>
      resolveTenantPermissions(pool, { userId, tenantId, branchId, permissions: new Set() }),
    revokeSession: (token) => revokeSession(pool, token),
  };
  const crmLeadTransition: CrmLeadTransitionPort = {
    transition: ({ userId, tenantId, branchId, request }) =>
      transitionCrmLeadRecord(
        pool,
        { userId, tenantId, branchId, permissions: new Set(['crm.lead.transition']) },
        request,
      ),
  };
  const salesOrderCreate: SalesOrderCreatePort = {
    create: async ({ userId, tenantId, branchId, request }) => {
      const record = await createSalesOrderRecord(
        pool,
        { userId, tenantId, branchId, permissions: new Set(['sales.order.create']) },
        request,
      );
      return { orderId: record.orderId, status: 'draft' };
    },
  };
  const inventoryAdjust: InventoryAdjustPort = {
    adjust: ({ userId, tenantId, branchId, request }) =>
      appendInventoryAdjustment(
        pool,
        { userId, tenantId, branchId, permissions: new Set(['inventory.stock.adjust']) },
        request,
      ),
  };
  const erpPorts: ErpPorts = {
    purchaseOrderCreate: {
      create: ({ userId, tenantId, branchId, request }) =>
        createPurchaseOrderRecord(
          pool,
          { userId, tenantId, branchId, permissions: new Set(['procurement.po.create']) },
          request,
        ),
    },
    journalEntryCreate: {
      create: ({ userId, tenantId, branchId, request }) =>
        createJournalEntryRecord(
          pool,
          { userId, tenantId, branchId, permissions: new Set(['finance.journal.create']) },
          request,
        ),
    },
    employeeCreate: {
      create: ({ userId, tenantId, branchId, request }) =>
        createEmployeeRecord(
          pool,
          { userId, tenantId, branchId, permissions: new Set(['hr.employee.create']) },
          request,
        ),
    },
    payrollRunCreate: {
      create: ({ userId, tenantId, branchId, request }) =>
        createPayrollRunRecord(
          pool,
          { userId, tenantId, branchId, permissions: new Set(['payroll.run.create']) },
          request,
        ),
    },
    projectTaskTransition: {
      transition: ({ userId, tenantId, branchId, request }) =>
        transitionProjectTaskRecord(
          pool,
          { userId, tenantId, branchId, permissions: new Set(['project.task.transition']) },
          request,
        ),
    },
    posSaleCreate: {
      create: ({ userId, tenantId, branchId, request }) =>
        createPosSaleRecord(
          pool,
          { userId, tenantId, branchId, permissions: new Set(['pos.sale.create']) },
          request,
        ),
    },
    ecommerceOrderCreate: {
      create: ({ userId, tenantId, branchId, request }) =>
        createEcommerceOrderRecord(
          pool,
          { userId, tenantId, branchId, permissions: new Set(['ecommerce.order.create']) },
          request,
        ),
    },
    workOrderCreate: {
      create: ({ userId, tenantId, branchId, request }) =>
        createWorkOrderRecord(
          pool,
          { userId, tenantId, branchId, permissions: new Set(['manufacturing.wo.create']) },
          request,
        ),
    },
    salesOrdersList: {
      list: async ({ userId, tenantId, branchId, query }) => {
        const res = await listSalesOrders(
          pool,
          { userId, tenantId, branchId, permissions: new Set(['sales.order.read']) },
          { limit: query.pageSize, offset: (query.page - 1) * query.pageSize },
        );
        return {
          items: [...res.items],
          page: query.page,
          pageSize: query.pageSize,
          total: res.offset + res.items.length,
        };
      },
    },
    inventoryProductsList: {
      list: async ({ userId, tenantId, branchId, query }) => {
        const res = await listInventoryProducts(
          pool,
          { userId, tenantId, branchId, permissions: new Set(['inventory.stock.read']) },
          { limit: query.pageSize, offset: (query.page - 1) * query.pageSize },
        );
        return {
          items: [...res.items],
          page: query.page,
          pageSize: query.pageSize,
          total: res.offset + res.items.length,
        };
      },
    },
    crmLeadsList: {
      list: async ({ userId, tenantId, branchId, query }) => {
        const res = await listCrmLeads(
          pool,
          { userId, tenantId, branchId, permissions: new Set(['crm.lead.read']) },
          { limit: query.pageSize, offset: (query.page - 1) * query.pageSize },
        );
        return {
          items: [...res.items],
          page: query.page,
          pageSize: query.pageSize,
          total: res.offset + res.items.length,
        };
      },
    },
    purchaseOrdersList: {
      list: async ({ userId, tenantId, branchId, query }) => {
        const res = await listPurchaseOrders(
          pool,
          { userId, tenantId, branchId, permissions: new Set(['procurement.po.read']) },
          { limit: query.pageSize, offset: (query.page - 1) * query.pageSize },
        );
        return {
          items: [...res.items],
          page: query.page,
          pageSize: query.pageSize,
          total: res.offset + res.items.length,
        };
      },
    },
    journalEntriesList: {
      list: async ({ userId, tenantId, branchId, query }) => {
        const res = await listJournalEntries(
          pool,
          { userId, tenantId, branchId, permissions: new Set(['finance.journal.read']) },
          { limit: query.pageSize, offset: (query.page - 1) * query.pageSize },
        );
        return {
          items: [...res.items],
          page: query.page,
          pageSize: query.pageSize,
          total: res.offset + res.items.length,
        };
      },
    },
    employeesList: {
      list: async ({ userId, tenantId, branchId, query }) => {
        const res = await listEmployees(
          pool,
          { userId, tenantId, branchId, permissions: new Set(['hr.employee.read']) },
          { limit: query.pageSize, offset: (query.page - 1) * query.pageSize },
        );
        return {
          items: [...res.items],
          page: query.page,
          pageSize: query.pageSize,
          total: res.offset + res.items.length,
        };
      },
    },
    payrollRunsList: {
      list: async ({ userId, tenantId, branchId, query }) => {
        const res = await listPayrollRuns(
          pool,
          { userId, tenantId, branchId, permissions: new Set(['payroll.run.read']) },
          { limit: query.pageSize, offset: (query.page - 1) * query.pageSize },
        );
        return {
          items: [...res.items],
          page: query.page,
          pageSize: query.pageSize,
          total: res.offset + res.items.length,
        };
      },
    },
    projectTasksList: {
      list: async ({ userId, tenantId, branchId, query }) => {
        const res = await listProjectTasks(
          pool,
          { userId, tenantId, branchId, permissions: new Set(['project.task.read']) },
          { limit: query.pageSize, offset: (query.page - 1) * query.pageSize },
        );
        return {
          items: [...res.items],
          page: query.page,
          pageSize: query.pageSize,
          total: res.offset + res.items.length,
        };
      },
    },
  };
  const app = await createApp(
    config,
    async () => {
      await pool.query('SELECT 1');
    },
    undefined,
    [],
    auth,
    crmLeadTransition,
    salesOrderCreate,
    inventoryAdjust,
    { erpPorts },
  );
  await app.listen(config.API_PORT, config.API_HOST);
  console.log(
    JSON.stringify({ event: 'api.started', host: config.API_HOST, port: config.API_PORT }),
  );
  let stopping = false;
  const shutdown = async () => {
    if (stopping) return;
    stopping = true;
    const deadline = setTimeout(() => {
      process.exit(1);
    }, 10000);
    deadline.unref();
    try {
      await app.close();
      await pool.end();
      clearTimeout(deadline);
    } catch {
      console.error(JSON.stringify({ event: 'api.shutdown_failed' }));
      process.exitCode = 1;
    }
  };
  process.once('SIGTERM', () => {
    void shutdown();
  });
  process.once('SIGINT', () => {
    void shutdown();
  });
} catch {
  console.error(
    JSON.stringify({
      event: 'api.start_failed',
      message:
        'Check required environment fields and port availability. Credential values are never printed.',
    }),
  );
  process.exitCode = 1;
}
