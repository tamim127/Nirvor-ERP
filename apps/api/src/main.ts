import { readConfiguration } from '@nirvor/contracts';
import {
  appendInventoryAdjustment,
  authenticateUser,
  createPool,
  createSalesOrderRecord,
  createSession,
  resolveAuthorizedContext,
  resolveSession,
  resolveTenantPermissions,
  revokeSession,
  transitionCrmLeadRecord,
} from '@nirvor/database';
import {
  createApp,
  type AuthPort,
  type CrmLeadTransitionPort,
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
