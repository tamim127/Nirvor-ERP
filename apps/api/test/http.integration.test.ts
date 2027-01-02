import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { Controller, Get, Post } from '@nestjs/common';
import type { AddressInfo } from 'node:net';
import {
  errorResponseSchema,
  healthResponseSchema,
  readConfiguration,
  type PermissionCode,
} from '@nirvor/contracts';
import {
  createApp,
  PRODUCTION_SESSION_COOKIE,
  PublicEndpoint,
  type AuthPort,
  type CreateAppOptions,
  type CrmLeadTransitionInput,
  type CrmLeadTransitionPort,
  type EcommerceOrderCreateInput,
  type EcommerceOrderCreatePort,
  type EmployeeCreateInput,
  type EmployeeCreatePort,
  type InventoryAdjustInput,
  type InventoryAdjustPort,
  type JournalEntryCreateInput,
  type JournalEntryCreatePort,
  type PaginatedListInput,
  type PaginatedListPort,
  type PayrollRunCreateInput,
  type PayrollRunCreatePort,
  type PosSaleCreateInput,
  type PosSaleCreatePort,
  type ProjectTaskTransitionInput,
  type ProjectTaskTransitionPort,
  type PurchaseOrderCreateInput,
  type PurchaseOrderCreatePort,
  type SalesOrderCreateInput,
  type SalesOrderCreatePort,
  type WorkOrderCreateInput,
  type WorkOrderCreatePort,
} from '../src/app.js';
import type { SafeEvent } from '../src/controls.js';

class TestRepositoryConflictError extends Error {
  constructor() {
    super('secret-internal-constraint-name');
    this.name = 'RepositoryConflictError';
  }
}

@Controller('test')
class TestController {
  @Get('private') privateRoute() {
    return { shouldNeverReturn: true };
  }
  @Get('error') @PublicEndpoint() failure() {
    throw new Error('internal-sensitive-value');
  }
  @Get('conflict-named') @PublicEndpoint() conflictNamed() {
    throw new TestRepositoryConflictError();
  }
  @Get('conflict-status') @PublicEndpoint() conflictStatus() {
    const error = new Error('internal-db-revision-details') as Error & { statusCode: number };
    error.statusCode = 409;
    throw error;
  }
  @Post('body') @PublicEndpoint() body() {
    return { ok: true };
  }
}

async function fixture(
  overrides: Record<string, string> = {},
  probe: () => Promise<void> = async () => {},
  auth?: AuthPort,
  crmLeadTransition?: CrmLeadTransitionPort,
  salesOrderCreate?: SalesOrderCreatePort,
  inventoryAdjust?: InventoryAdjustPort,
  options?: CreateAppOptions,
) {
  const config = readConfiguration({
    DATABASE_URL: `postgresql://test:${randomBytes(20).toString('hex')}@localhost/test`,
    API_RATE_LIMIT: '1000',
    ...overrides,
  });
  const events: SafeEvent[] = [];
  const app = await createApp(
    config,
    probe,
    (event) => events.push(event),
    [TestController],
    auth,
    crmLeadTransition,
    salesOrderCreate,
    inventoryAdjust,
    options,
  );
  await app.listen(0, '127.0.0.1');
  const address = app.getHttpServer().address() as AddressInfo;
  return { app, events, url: `http://127.0.0.1:${address.port}` };
}

test('login, server-derived session context and logout', async () => {
  const tenantId = '11111111-1111-4111-8111-111111111111';
  const branchId = '44444444-4444-4444-8444-444444444444';
  const token = 'a'.repeat(64);
  let revoked = false;
  const auth: AuthPort = {
    authenticate: async (email, password) =>
      email === 'owner@example.com' && password === 'correct horse battery staple'
        ? { userId: '22222222-2222-4222-8222-222222222222' }
        : null,
    createSession: async () => ({ token, expiresAt: new Date(Date.now() + 60_000) }),
    resolveSession: async (candidate) =>
      !revoked && candidate === token
        ? { userId: '22222222-2222-4222-8222-222222222222', tenantIds: [tenantId] }
        : null,
    resolveContext: async (candidate, requestedTenant, requestedBranch) =>
      !revoked &&
      candidate === token &&
      requestedTenant === tenantId &&
      requestedBranch === branchId
        ? { userId: '22222222-2222-4222-8222-222222222222', tenantId, branchId }
        : null,
    revokeSession: async (candidate) => {
      if (candidate !== token) return false;
      revoked = true;
      return true;
    },
  };
  const { app, url } = await fixture({}, async () => {}, auth);
  try {
    const invalid = await fetch(`${url}/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'owner@example.com', password: 'short' }),
    });
    assert.equal(invalid.status, 400);
    const login = await fetch(`${url}/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        email: 'owner@example.com',
        password: 'correct horse battery staple',
      }),
    });
    assert.equal(login.status, 200);
    const cookie = login.headers.get('set-cookie');
    assert.ok(cookie?.startsWith('nirvor_session='));
    assert.equal(
      (
        await fetch(`${url}/test/private`, {
          headers: { cookie: cookie?.split(';')[0] ?? '', 'x-role': 'owner' },
        })
      ).status,
      403,
      'A valid session and forged role must not authorize an undeclared action',
    );
    assert.equal(
      (
        await fetch(`${url}/auth/session`, {
          headers: { cookie: 'nirvor_session=malformed' },
        })
      ).status,
      401,
    );
    const session = await fetch(`${url}/auth/session`, {
      headers: {
        cookie: cookie?.split(';')[0] ?? '',
        'x-tenant-id': tenantId,
        'x-branch-id': branchId,
      },
    });
    assert.equal(session.status, 200);
    assert.deepEqual(await session.json(), {
      userId: '22222222-2222-4222-8222-222222222222',
      tenantIds: [tenantId],
    });
    assert.equal(
      (
        await fetch(`${url}/auth/session`, {
          headers: {
            cookie: cookie?.split(';')[0] ?? '',
            'x-tenant-id': '33333333-3333-4333-8333-333333333333',
            'x-branch-id': branchId,
          },
        })
      ).status,
      401,
    );
    const logout = await fetch(`${url}/auth/logout`, {
      method: 'POST',
      headers: { cookie: cookie?.split(';')[0] ?? '' },
    });
    assert.equal(logout.status, 200);
    assert.match(logout.headers.get('set-cookie') ?? '', /Max-Age=0/);
    assert.equal(
      (
        await fetch(`${url}/auth/session`, {
          headers: {
            cookie: cookie?.split(';')[0] ?? '',
            'x-tenant-id': tenantId,
            'x-branch-id': branchId,
          },
        })
      ).status,
      401,
    );
  } finally {
    await app.close();
  }
});

test('HTTP health, safe errors, request IDs, headers and deny-by-default', async () => {
  const { app, url, events } = await fixture();
  try {
    const health = await fetch(`${url}/health/live`, {
      headers: { 'x-request-id': 'untrusted', authorization: 'sensitive-input' },
    });
    assert.equal(health.status, 200);
    assert.ok(healthResponseSchema.safeParse(await health.json()).success);
    assert.notEqual(health.headers.get('x-request-id'), 'untrusted');
    assert.equal(health.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(health.headers.get('cache-control'), 'no-store');
    assert.equal((await fetch(`${url}/health/ready`)).status, 200);
    for (const [path, status] of [
      ['/test/private', 401],
      ['/missing?token=sensitive-input', 404],
      ['/test/error', 500],
    ] as const) {
      const response = await fetch(`${url}${path}`, {
        headers: { 'x-tenant-id': 'forged', 'x-role': 'owner' },
      });
      assert.equal(response.status, status);
      const body: unknown = await response.json();
      assert.ok(errorResponseSchema.safeParse(body).success);
      assert.ok(!JSON.stringify(body).includes('internal-sensitive'));
    }
    assert.ok(!JSON.stringify(events).includes('sensitive'));
    assert.ok(!JSON.stringify(events).includes('authorization'));
  } finally {
    await app.close();
  }
});

test('readiness failure does not take liveness down or leak dependency errors', async () => {
  const { app, url } = await fixture({}, async () => {
    throw new Error('private database address');
  });
  try {
    const response = await fetch(`${url}/health/ready`);
    assert.equal(response.status, 503);
    assert.ok(!JSON.stringify(await response.json()).includes('database address'));
    assert.equal((await fetch(`${url}/health/live`)).status, 200);
  } finally {
    await app.close();
  }
});

test('body parser rejects malformed and oversized payloads safely', async () => {
  const { app, url } = await fixture();
  try {
    for (const [body, expected] of [
      ['{broken', 400],
      [JSON.stringify({ data: 'x'.repeat(20000) }), 413],
    ] as const) {
      const response = await fetch(`${url}/test/body`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body,
      });
      assert.equal(response.status, expected);
      assert.ok(errorResponseSchema.safeParse(await response.json()).success);
    }
  } finally {
    await app.close();
  }
});

test('rate limits ignore spoofed forwarded addresses', async () => {
  const { app, url } = await fixture({ API_RATE_LIMIT: '1' });
  try {
    assert.equal((await fetch(`${url}/health/live`)).status, 200);
    const response = await fetch(`${url}/health/live`, {
      headers: { 'x-forwarded-for': '1.2.3.4' },
    });
    assert.equal(response.status, 429);
    assert.ok(response.headers.get('retry-after'));
  } finally {
    await app.close();
  }
});

test('inflight work is bounded and timeout returns a stable error', async () => {
  let started!: () => void;
  let release!: () => void;
  const began = new Promise<void>((resolve) => {
    started = resolve;
  });
  const waiting = new Promise<void>((resolve) => {
    release = resolve;
  });
  const { app, url } = await fixture(
    { API_MAX_INFLIGHT: '1', API_REQUEST_TIMEOUT_MS: '100' },
    async () => {
      started();
      await waiting;
    },
  );
  try {
    const request = fetch(`${url}/health/ready`);
    await began;
    assert.equal((await fetch(`${url}/health/live`)).status, 503);
    const timedOut = await request;
    assert.equal(timedOut.status, 504);
    assert.ok(errorResponseSchema.safeParse(await timedOut.json()).success);
  } finally {
    release();
    await new Promise((resolve) => setTimeout(resolve, 20));
    await app.close();
  }
});

test('POST /v1/auth/switch-context validates input and denies unowned tenant or branch', async () => {
  const userId = '22222222-2222-4222-8222-222222222222';
  const tenantId = '11111111-1111-4111-8111-111111111111';
  const otherTenantId = '33333333-3333-4333-8333-333333333333';
  const branchId = '44444444-4444-4444-8444-444444444444';
  const otherBranchId = '55555555-5555-4555-8555-555555555555';
  const token = 'b'.repeat(64);
  const auth: AuthPort = {
    authenticate: async () => null,
    createSession: async () => ({ token, expiresAt: new Date(Date.now() + 60_000) }),
    resolveSession: async (candidate) =>
      candidate === token ? { userId, tenantIds: [tenantId] } : null,
    resolveContext: async (candidate, reqTenant, reqBranch) =>
      candidate === token && reqTenant === tenantId && reqBranch === branchId
        ? { userId, tenantId, branchId }
        : null,
    revokeSession: async () => false,
  };
  const { app, url } = await fixture({}, async () => {}, auth);
  try {
    const cookie = `nirvor_session=${token}`;
    // Unauthenticated
    assert.equal(
      (
        await fetch(`${url}/v1/auth/switch-context`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ tenantId, branchId }),
        })
      ).status,
      401,
    );
    // Unknown field rejected by .strict()
    assert.equal(
      (
        await fetch(`${url}/v1/auth/switch-context`, {
          method: 'POST',
          headers: { 'content-type': 'application/json', cookie },
          body: JSON.stringify({ tenantId, branchId, role: 'owner' }),
        })
      ).status,
      400,
    );
    // Forged/unowned tenant denied
    assert.equal(
      (
        await fetch(`${url}/v1/auth/switch-context`, {
          method: 'POST',
          headers: { 'content-type': 'application/json', cookie },
          body: JSON.stringify({ tenantId: otherTenantId, branchId }),
        })
      ).status,
      403,
    );
    // Forged/unowned branch denied
    assert.equal(
      (
        await fetch(`${url}/v1/auth/switch-context`, {
          method: 'POST',
          headers: { 'content-type': 'application/json', cookie },
          body: JSON.stringify({ tenantId, branchId: otherBranchId }),
        })
      ).status,
      403,
    );
    // Authorized switch succeeds and returns clean { tenantId, branchId }
    const ok = await fetch(`${url}/v1/auth/switch-context`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie },
      body: JSON.stringify({ tenantId, branchId }),
    });
    assert.equal(ok.status, 200);
    assert.deepEqual(await ok.json(), { tenantId, branchId });
    // Root health endpoint stays intact
    const rootHealth = await fetch(`${url}/health`);
    assert.equal(rootHealth.status, 200);
    assert.ok(healthResponseSchema.safeParse(await rootHealth.json()).success);
  } finally {
    await app.close();
  }
});

test('POST /v1/crm/leads/transition enforces auth, RBAC permission, strict schema, and port wiring', async () => {
  const userId = '22222222-2222-4222-8222-222222222222';
  const tenantId = '11111111-1111-4111-8111-111111111111';
  const branchId = '44444444-4444-4444-8444-444444444444';
  const token = 'c'.repeat(64);
  let grantedPermissions: PermissionCode[] = [];
  let includeResolvePermissions = true;
  const auth: AuthPort = {
    authenticate: async () => null,
    createSession: async () => ({ token, expiresAt: new Date(Date.now() + 60_000) }),
    resolveSession: async (candidate) =>
      candidate === token ? { userId, tenantIds: [tenantId] } : null,
    resolveContext: async (candidate, reqTenant, reqBranch) =>
      candidate === token && reqTenant === tenantId && reqBranch === branchId
        ? { userId, tenantId, branchId }
        : null,
    revokeSession: async () => false,
  };
  const authWithPermissions: AuthPort = {
    ...auth,
    resolvePermissions: async () => (includeResolvePermissions ? grantedPermissions : []),
  };
  const validBody = {
    leadId: 'lead_12345678',
    commandId: 'cmd_12345678',
    expectedRevision: 0,
    toState: 'qualified',
  };
  const headers = {
    'content-type': 'application/json',
    cookie: `nirvor_session=${token}`,
    'x-tenant-id': tenantId,
    'x-branch-id': branchId,
  };

  // 1. Fail closed when resolvePermissions is missing on AuthPort
  {
    const { app, url } = await fixture({}, async () => {}, auth);
    try {
      const res = await fetch(`${url}/v1/crm/leads/transition`, {
        method: 'POST',
        headers,
        body: JSON.stringify(validBody),
      });
      assert.equal(res.status, 403);
    } finally {
      await app.close();
    }
  }

  // 2. Fail closed with 503 when authorized but CrmLeadTransitionPort is not wired
  {
    grantedPermissions = ['crm.lead.transition'];
    const { app, url } = await fixture({}, async () => {}, authWithPermissions);
    try {
      const res = await fetch(`${url}/v1/crm/leads/transition`, {
        method: 'POST',
        headers,
        body: JSON.stringify(validBody),
      });
      assert.equal(res.status, 503);
    } finally {
      await app.close();
    }
  }

  // 3. Full RBAC, strict validation, and server-resolved context passed to port
  {
    const captured: CrmLeadTransitionInput[] = [];
    const crmPort: CrmLeadTransitionPort = {
      transition: async (input) => {
        captured.push(input);
        return { leadId: input.request.leadId, state: input.request.toState, revision: 1 };
      },
    };
    const { app, url } = await fixture({}, async () => {}, authWithPermissions, crmPort);
    try {
      // Unauthenticated -> 401
      assert.equal(
        (
          await fetch(`${url}/v1/crm/leads/transition`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(validBody),
          })
        ).status,
        401,
      );

      // Authenticated without crm.lead.transition permission -> 403
      grantedPermissions = ['crm.lead.read'];
      assert.equal(
        (
          await fetch(`${url}/v1/crm/leads/transition`, {
            method: 'POST',
            headers,
            body: JSON.stringify(validBody),
          })
        ).status,
        403,
      );
      assert.equal(captured.length, 0);

      // Authenticated with permission, unknown field rejected by .strict() -> 400
      grantedPermissions = ['crm.lead.transition'];
      assert.equal(
        (
          await fetch(`${url}/v1/crm/leads/transition`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
              ...validBody,
              tenantId: '99999999-9999-4999-8999-999999999999',
            }),
          })
        ).status,
        400,
      );
      assert.equal(captured.length, 0);

      // Authorized valid request delegates to port with server-resolved tenantId/branchId/userId
      const ok = await fetch(`${url}/v1/crm/leads/transition`, {
        method: 'POST',
        headers,
        body: JSON.stringify(validBody),
      });
      assert.equal(ok.status, 200);
      assert.deepEqual(await ok.json(), {
        leadId: 'lead_12345678',
        state: 'qualified',
        revision: 1,
      });
      assert.equal(captured.length, 1);
      assert.deepEqual(captured[0], {
        tenantId,
        branchId,
        userId,
        request: validBody,
      });
    } finally {
      await app.close();
    }
  }
});

test('POST /v1/sales/orders enforces auth, RBAC permission, strict schema, and port wiring', async () => {
  const userId = '22222222-2222-4222-8222-222222222222';
  const tenantId = '11111111-1111-4111-8111-111111111111';
  const branchId = '44444444-4444-4444-8444-444444444444';
  const token = 'd'.repeat(64);
  let grantedPermissions: PermissionCode[] = [];
  const auth: AuthPort = {
    authenticate: async () => null,
    createSession: async () => ({ token, expiresAt: new Date(Date.now() + 60_000) }),
    resolveSession: async (candidate) =>
      candidate === token ? { userId, tenantIds: [tenantId] } : null,
    resolveContext: async (candidate, reqTenant, reqBranch) =>
      candidate === token && reqTenant === tenantId && reqBranch === branchId
        ? { userId, tenantId, branchId }
        : null,
    revokeSession: async () => false,
  };
  const authWithPermissions: AuthPort = {
    ...auth,
    resolvePermissions: async () => grantedPermissions,
  };
  const validBody = {
    commandId: 'cmd_sales_001',
    customerId: 'cust_12345678',
    currency: 'BDT',
    lines: [{ productId: 'prod_12345678', quantity: 2, unitPriceMinor: 15000 }],
  };
  const headers = {
    'content-type': 'application/json',
    cookie: `nirvor_session=${token}`,
    'x-tenant-id': tenantId,
    'x-branch-id': branchId,
  };

  // 1. Fail closed when resolvePermissions is missing on AuthPort
  {
    const { app, url } = await fixture({}, async () => {}, auth);
    try {
      const res = await fetch(`${url}/v1/sales/orders`, {
        method: 'POST',
        headers,
        body: JSON.stringify(validBody),
      });
      assert.equal(res.status, 403);
    } finally {
      await app.close();
    }
  }

  // 2. Fail closed with 503 when authorized but SalesOrderCreatePort is not wired
  {
    grantedPermissions = ['sales.order.create'];
    const { app, url } = await fixture({}, async () => {}, authWithPermissions);
    try {
      const res = await fetch(`${url}/v1/sales/orders`, {
        method: 'POST',
        headers,
        body: JSON.stringify(validBody),
      });
      assert.equal(res.status, 503);
    } finally {
      await app.close();
    }
  }

  // 3. Full RBAC, strict validation, and server-resolved context passed to port
  {
    const captured: SalesOrderCreateInput[] = [];
    const salesPort: SalesOrderCreatePort = {
      create: async (input) => {
        captured.push(input);
        return { orderId: 'ord_12345678', status: 'draft' };
      },
    };
    const { app, url } = await fixture(
      {},
      async () => {},
      authWithPermissions,
      undefined,
      salesPort,
    );
    try {
      // Unauthenticated -> 401
      assert.equal(
        (
          await fetch(`${url}/v1/sales/orders`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(validBody),
          })
        ).status,
        401,
      );

      // Authenticated without sales.order.create permission -> 403
      grantedPermissions = ['sales.order.read'];
      assert.equal(
        (
          await fetch(`${url}/v1/sales/orders`, {
            method: 'POST',
            headers,
            body: JSON.stringify(validBody),
          })
        ).status,
        403,
      );
      assert.equal(captured.length, 0);

      // Unknown field (tenantId) rejected by .strict() -> 400
      grantedPermissions = ['sales.order.create'];
      assert.equal(
        (
          await fetch(`${url}/v1/sales/orders`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
              ...validBody,
              tenantId: '99999999-9999-4999-8999-999999999999',
            }),
          })
        ).status,
        400,
      );
      assert.equal(captured.length, 0);

      // Float unitPriceMinor rejected -> 400
      assert.equal(
        (
          await fetch(`${url}/v1/sales/orders`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
              ...validBody,
              lines: [{ productId: 'prod_12345678', quantity: 2, unitPriceMinor: 150.5 }],
            }),
          })
        ).status,
        400,
      );
      assert.equal(captured.length, 0);

      // Authorized valid request delegates to port with server-resolved tenantId/branchId/userId
      const ok = await fetch(`${url}/v1/sales/orders`, {
        method: 'POST',
        headers,
        body: JSON.stringify(validBody),
      });
      assert.equal(ok.status, 200);
      assert.deepEqual(await ok.json(), {
        orderId: 'ord_12345678',
        status: 'draft',
      });
      assert.equal(captured.length, 1);
      assert.deepEqual(captured[0], {
        tenantId,
        branchId,
        userId,
        request: validBody,
      });
    } finally {
      await app.close();
    }
  }
});

test('POST /v1/inventory/adjust enforces auth, RBAC permission, strict schema, and port wiring', async () => {
  const userId = '22222222-2222-4222-8222-222222222222';
  const tenantId = '11111111-1111-4111-8111-111111111111';
  const branchId = '44444444-4444-4444-8444-444444444444';
  const token = 'e'.repeat(64);
  let grantedPermissions: PermissionCode[] = [];
  const auth: AuthPort = {
    authenticate: async () => null,
    createSession: async () => ({ token, expiresAt: new Date(Date.now() + 60_000) }),
    resolveSession: async (candidate) =>
      candidate === token ? { userId, tenantIds: [tenantId] } : null,
    resolveContext: async (candidate, reqTenant, reqBranch) =>
      candidate === token && reqTenant === tenantId && reqBranch === branchId
        ? { userId, tenantId, branchId }
        : null,
    revokeSession: async () => false,
  };
  const authWithPermissions: AuthPort = {
    ...auth,
    resolvePermissions: async () => grantedPermissions,
  };
  const validBody = {
    commandId: 'cmd_inv_001',
    productId: 'prod_12345678',
    warehouseId: 'wh_12345678',
    deltaQuantity: -5,
    reasonCode: 'stock_damage',
  };
  const headers = {
    'content-type': 'application/json',
    cookie: `nirvor_session=${token}`,
    'x-tenant-id': tenantId,
    'x-branch-id': branchId,
  };

  // 1. Fail closed when resolvePermissions is missing on AuthPort
  {
    const { app, url } = await fixture({}, async () => {}, auth);
    try {
      const res = await fetch(`${url}/v1/inventory/adjust`, {
        method: 'POST',
        headers,
        body: JSON.stringify(validBody),
      });
      assert.equal(res.status, 403);
    } finally {
      await app.close();
    }
  }

  // 2. Fail closed with 503 when authorized but InventoryAdjustPort is not wired
  {
    grantedPermissions = ['inventory.stock.adjust'];
    const { app, url } = await fixture({}, async () => {}, authWithPermissions);
    try {
      const res = await fetch(`${url}/v1/inventory/adjust`, {
        method: 'POST',
        headers,
        body: JSON.stringify(validBody),
      });
      assert.equal(res.status, 503);
    } finally {
      await app.close();
    }
  }

  // 3. Full RBAC, strict validation, and server-resolved context passed to port
  {
    const captured: InventoryAdjustInput[] = [];
    const inventoryPort: InventoryAdjustPort = {
      adjust: async (input) => {
        captured.push(input);
        return { ledgerEntryId: 'led_12345678', deltaQuantity: input.request.deltaQuantity };
      },
    };
    const { app, url } = await fixture(
      {},
      async () => {},
      authWithPermissions,
      undefined,
      undefined,
      inventoryPort,
    );
    try {
      // Unauthenticated -> 401
      assert.equal(
        (
          await fetch(`${url}/v1/inventory/adjust`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(validBody),
          })
        ).status,
        401,
      );

      // Authenticated without inventory.stock.adjust permission -> 403
      grantedPermissions = ['inventory.stock.read'];
      assert.equal(
        (
          await fetch(`${url}/v1/inventory/adjust`, {
            method: 'POST',
            headers,
            body: JSON.stringify(validBody),
          })
        ).status,
        403,
      );
      assert.equal(captured.length, 0);

      // Unknown field (tenantId) rejected by .strict() -> 400
      grantedPermissions = ['inventory.stock.adjust'];
      assert.equal(
        (
          await fetch(`${url}/v1/inventory/adjust`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
              ...validBody,
              tenantId: '99999999-9999-4999-8999-999999999999',
            }),
          })
        ).status,
        400,
      );
      assert.equal(captured.length, 0);

      // Zero deltaQuantity rejected -> 400
      assert.equal(
        (
          await fetch(`${url}/v1/inventory/adjust`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
              ...validBody,
              deltaQuantity: 0,
            }),
          })
        ).status,
        400,
      );
      assert.equal(captured.length, 0);

      // Authorized valid request delegates to port with server-resolved tenantId/branchId/userId
      const ok = await fetch(`${url}/v1/inventory/adjust`, {
        method: 'POST',
        headers,
        body: JSON.stringify(validBody),
      });
      assert.equal(ok.status, 200);
      assert.deepEqual(await ok.json(), {
        ledgerEntryId: 'led_12345678',
        deltaQuantity: -5,
      });
      assert.equal(captured.length, 1);
      assert.deepEqual(captured[0], {
        tenantId,
        branchId,
        userId,
        request: validBody,
      });
    } finally {
      await app.close();
    }
  }
});

test('duplicate nirvor_session cookies fail closed with 401', async () => {
  const userId = '22222222-2222-4222-8222-222222222222';
  const tenantId = '11111111-1111-4111-8111-111111111111';
  const branchId = '44444444-4444-4444-8444-444444444444';
  const validToken = 'f'.repeat(64);
  const otherToken = '0'.repeat(64);
  const auth: AuthPort = {
    authenticate: async () => null,
    createSession: async () => ({ token: validToken, expiresAt: new Date(Date.now() + 60_000) }),
    resolveSession: async (candidate) =>
      candidate === validToken ? { userId, tenantIds: [tenantId] } : null,
    resolveContext: async (candidate, reqTenant, reqBranch) =>
      candidate === validToken && reqTenant === tenantId && reqBranch === branchId
        ? { userId, tenantId, branchId }
        : null,
    revokeSession: async () => false,
  };
  const { app, url } = await fixture({}, async () => {}, auth);
  try {
    // Control: single valid session cookie succeeds
    const ok = await fetch(`${url}/auth/session`, {
      headers: {
        cookie: `nirvor_session=${validToken}`,
        'x-tenant-id': tenantId,
        'x-branch-id': branchId,
      },
    });
    assert.equal(ok.status, 200);

    // Duplicate cookies (valid first, attacker second) -> 401
    const dupValidFirst = await fetch(`${url}/auth/session`, {
      headers: {
        cookie: `nirvor_session=${validToken}; nirvor_session=${otherToken}`,
        'x-tenant-id': tenantId,
        'x-branch-id': branchId,
      },
    });
    assert.equal(dupValidFirst.status, 401);

    // Duplicate cookies (empty first, valid second) -> 401
    const dupEmptyFirst = await fetch(`${url}/auth/session`, {
      headers: {
        cookie: `nirvor_session=; nirvor_session=${validToken}`,
        'x-tenant-id': tenantId,
        'x-branch-id': branchId,
      },
    });
    assert.equal(dupEmptyFirst.status, 401);

    // Duplicate identical cookies -> 401
    const dupIdentical = await fetch(`${url}/auth/session`, {
      headers: {
        cookie: `nirvor_session=${validToken}; nirvor_session=${validToken}`,
        'x-tenant-id': tenantId,
        'x-branch-id': branchId,
      },
    });
    assert.equal(dupIdentical.status, 401);
  } finally {
    await app.close();
  }
});

test('CSRF defense-in-depth rejects cross-origin mutations with 403 CSRF_ORIGIN_REJECTED', async () => {
  const { app, url } = await fixture(
    {},
    async () => {},
    undefined,
    undefined,
    undefined,
    undefined,
    { allowedOrigins: ['https://app.nirvor.example'] },
  );
  try {
    // Disallowed Origin header -> 403 CSRF_ORIGIN_REJECTED
    const crossOrigin = await fetch(`${url}/test/body`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        origin: 'https://evil.example.com',
      },
      body: JSON.stringify({ ok: true }),
    });
    assert.equal(crossOrigin.status, 403);
    const crossBody = (await crossOrigin.json()) as { error: { code: string } };
    assert.ok(errorResponseSchema.safeParse(crossBody).success);
    assert.equal(crossBody.error.code, 'CSRF_ORIGIN_REJECTED');

    // Disallowed Referer header -> 403 CSRF_ORIGIN_REJECTED
    const crossReferer = await fetch(`${url}/test/body`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        referer: 'https://evil.example.com/attack',
      },
      body: JSON.stringify({ ok: true }),
    });
    assert.equal(crossReferer.status, 403);
    assert.equal(
      ((await crossReferer.json()) as { error: { code: string } }).error.code,
      'CSRF_ORIGIN_REJECTED',
    );

    // Opaque null origin -> 403 CSRF_ORIGIN_REJECTED
    const nullOrigin = await fetch(`${url}/test/body`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        origin: 'null',
      },
      body: JSON.stringify({ ok: true }),
    });
    assert.equal(nullOrigin.status, 403);

    // Allowlisted Origin -> 201
    const allowed = await fetch(`${url}/test/body`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        origin: 'https://app.nirvor.example',
      },
      body: JSON.stringify({ ok: true }),
    });
    assert.equal(allowed.status, 201);

    // Same-host Origin -> 201
    const sameOrigin = await fetch(`${url}/test/body`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        origin: url,
      },
      body: JSON.stringify({ ok: true }),
    });
    assert.equal(sameOrigin.status, 201);

    // GET request with cross-origin Origin is not blocked by CSRF mutation guard
    const safeGet = await fetch(`${url}/health/live`, {
      headers: { origin: 'https://evil.example.com' },
    });
    assert.equal(safeGet.status, 200);
  } finally {
    await app.close();
  }
});

test('POST /auth/login enforces dedicated auth brute-force rate limit with 429', async () => {
  const auth: AuthPort = {
    authenticate: async () => null,
    createSession: async () => ({
      token: 'a'.repeat(64),
      expiresAt: new Date(Date.now() + 60_000),
    }),
    resolveSession: async () => null,
    resolveContext: async () => null,
    revokeSession: async () => false,
  };
  const { app, url } = await fixture({}, async () => {}, auth, undefined, undefined, undefined, {
    authRateLimit: 2,
    authRateWindowMs: 60_000,
  });
  try {
    const attempt = (email: string) =>
      fetch(`${url}/auth/login`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, password: 'wrong password attempt' }),
      });
    assert.equal((await attempt('owner@example.com')).status, 401);
    assert.equal((await attempt('  OWNER@example.com  ')).status, 401);
    const limited = await attempt('owner@example.com');
    assert.equal(limited.status, 429);
    assert.ok(limited.headers.get('retry-after'));
    const body = (await limited.json()) as { error: { code: string } };
    assert.ok(errorResponseSchema.safeParse(body).success);
    assert.equal(body.error.code, 'RATE_LIMITED');
    // Distinct email hash gets its own bucket
    assert.equal((await attempt('other@example.com')).status, 401);
  } finally {
    await app.close();
  }
});

test('conflict errors map cleanly to 409 CONFLICT without leaking internals', async () => {
  const { app, url } = await fixture();
  try {
    for (const path of ['/test/conflict-named', '/test/conflict-status']) {
      const response = await fetch(`${url}${path}`);
      assert.equal(response.status, 409);
      const body = (await response.json()) as { error: { code: string; message: string } };
      assert.ok(errorResponseSchema.safeParse(body).success);
      assert.equal(body.error.code, 'CONFLICT');
      assert.ok(!JSON.stringify(body).includes('secret-internal'));
      assert.ok(!JSON.stringify(body).includes('internal-db-revision'));
    }
  } finally {
    await app.close();
  }
});

test('production NODE_ENV uses __Host-nirvor_session cookie with Secure flag and strict duplicates', async () => {
  const userId = '22222222-2222-4222-8222-222222222222';
  const tenantId = '11111111-1111-4111-8111-111111111111';
  const branchId = '44444444-4444-4444-8444-444444444444';
  const token = '9'.repeat(64);
  const auth: AuthPort = {
    authenticate: async (email, password) =>
      email === 'owner@example.com' && password === 'correct horse battery staple'
        ? { userId }
        : null,
    createSession: async () => ({ token, expiresAt: new Date(Date.now() + 60_000) }),
    resolveSession: async (candidate) =>
      candidate === token ? { userId, tenantIds: [tenantId] } : null,
    resolveContext: async (candidate, reqTenant, reqBranch) =>
      candidate === token && reqTenant === tenantId && reqBranch === branchId
        ? { userId, tenantId, branchId }
        : null,
    revokeSession: async () => true,
  };
  const { app, url } = await fixture({ NODE_ENV: 'production' }, async () => {}, auth);
  try {
    const login = await fetch(`${url}/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        email: 'owner@example.com',
        password: 'correct horse battery staple',
      }),
    });
    assert.equal(login.status, 200);
    const setCookie = login.headers.get('set-cookie') ?? '';
    assert.ok(setCookie.startsWith(`${PRODUCTION_SESSION_COOKIE}=${token};`));
    assert.match(setCookie, /;\s*Secure\b/);
    assert.match(setCookie, /;\s*HttpOnly\b/);
    assert.match(setCookie, /;\s*SameSite=Strict\b/);
    assert.match(setCookie, /;\s*Path=\//);
    assert.doesNotMatch(setCookie, /;\s*Domain=/i);

    // Non-prefixed cookie is not accepted in production
    assert.equal(
      (
        await fetch(`${url}/auth/session`, {
          headers: {
            cookie: `nirvor_session=${token}`,
            'x-tenant-id': tenantId,
            'x-branch-id': branchId,
          },
        })
      ).status,
      401,
    );

    // __Host-nirvor_session cookie is accepted
    assert.equal(
      (
        await fetch(`${url}/auth/session`, {
          headers: {
            cookie: `${PRODUCTION_SESSION_COOKIE}=${token}`,
            'x-tenant-id': tenantId,
            'x-branch-id': branchId,
          },
        })
      ).status,
      200,
    );

    // Duplicate __Host-nirvor_session cookies fail closed with 401
    assert.equal(
      (
        await fetch(`${url}/auth/session`, {
          headers: {
            cookie: `${PRODUCTION_SESSION_COOKIE}=${token}; ${PRODUCTION_SESSION_COOKIE}=${token}`,
            'x-tenant-id': tenantId,
            'x-branch-id': branchId,
          },
        })
      ).status,
      401,
    );

    // Logout clears __Host-nirvor_session with Max-Age=0 and Secure
    const logout = await fetch(`${url}/auth/logout`, {
      method: 'POST',
      headers: { cookie: `${PRODUCTION_SESSION_COOKIE}=${token}` },
    });
    assert.equal(logout.status, 200);
    const cleared = logout.headers.get('set-cookie') ?? '';
    assert.ok(cleared.startsWith(`${PRODUCTION_SESSION_COOKIE}=;`));
    assert.match(cleared, /Max-Age=0/);
    assert.match(cleared, /;\s*Secure\b/);
  } finally {
    await app.close();
  }
});

test('5 new ERP endpoints enforce auth, RBAC, strict schemas, fail-closed 503, and server-resolved context', async () => {
  const userId = '22222222-2222-4222-8222-222222222222';
  const tenantId = '11111111-1111-4111-8111-111111111111';
  const branchId = '44444444-4444-4444-8444-444444444444';
  const token = '7'.repeat(64);
  let grantedPermissions: PermissionCode[] = [];
  const auth: AuthPort = {
    authenticate: async () => null,
    createSession: async () => ({ token, expiresAt: new Date(Date.now() + 60_000) }),
    resolveSession: async (candidate) =>
      candidate === token ? { userId, tenantIds: [tenantId] } : null,
    resolveContext: async (candidate, reqTenant, reqBranch) =>
      candidate === token && reqTenant === tenantId && reqBranch === branchId
        ? { userId, tenantId, branchId }
        : null,
    revokeSession: async () => false,
  };
  const authWithPermissions: AuthPort = {
    ...auth,
    resolvePermissions: async () => grantedPermissions,
  };
  const headers = {
    'content-type': 'application/json',
    cookie: `nirvor_session=${token}`,
    'x-tenant-id': tenantId,
    'x-branch-id': branchId,
  };

  const cases: Array<{
    name: string;
    path: string;
    permission: PermissionCode;
    validBody: Record<string, unknown>;
    invalidBodies: Array<Record<string, unknown>>;
    expectedResponse: Record<string, unknown>;
  }> = [
    {
      name: 'procurement PO create',
      path: '/v1/procurement/purchase-orders',
      permission: 'procurement.po.create',
      validBody: {
        commandId: 'cmd_po_001',
        supplierId: 'sup_12345678',
        currency: 'BDT',
        lines: [{ productId: 'prod_12345678', quantity: 5, unitCostMinor: 2500 }],
      },
      invalidBodies: [
        {
          commandId: 'cmd_po_001',
          supplierId: 'sup_12345678',
          currency: 'BDT',
          tenantId: '99999999-9999-4999-8999-999999999999',
          lines: [{ productId: 'prod_12345678', quantity: 5, unitCostMinor: 2500 }],
        },
        {
          commandId: 'cmd_po_001',
          supplierId: 'sup_12345678',
          currency: 'BDT',
          lines: [{ productId: 'prod_12345678', quantity: 5, unitCostMinor: 25.5 }],
        },
      ],
      expectedResponse: { purchaseOrderId: 'po_12345678', status: 'draft' },
    },
    {
      name: 'finance journal entry create',
      path: '/v1/finance/journal-entries',
      permission: 'finance.journal.create',
      validBody: {
        commandId: 'cmd_je_001',
        postingDate: '2027-01-02',
        currency: 'BDT',
        lines: [
          { accountCode: '1000', debitMinor: 5000, creditMinor: 0 },
          { accountCode: '4000', debitMinor: 0, creditMinor: 5000 },
        ],
      },
      invalidBodies: [
        {
          commandId: 'cmd_je_001',
          postingDate: '2027-01-02',
          currency: 'BDT',
          tenantId: '99999999-9999-4999-8999-999999999999',
          lines: [
            { accountCode: '1000', debitMinor: 5000, creditMinor: 0 },
            { accountCode: '4000', debitMinor: 0, creditMinor: 5000 },
          ],
        },
        {
          commandId: 'cmd_je_001',
          postingDate: '2027-01-02',
          currency: 'BDT',
          lines: [
            { accountCode: '1000', debitMinor: 5000, creditMinor: 0 },
            { accountCode: '4000', debitMinor: 0, creditMinor: 4999 },
          ],
        },
      ],
      expectedResponse: { journalEntryId: 'je_12345678', status: 'posted' },
    },
    {
      name: 'HR employee create',
      path: '/v1/hr/employees',
      permission: 'hr.employee.create',
      validBody: {
        commandId: 'cmd_emp_001',
        employeeCode: 'EMP-0001',
        contactRef: 'cnt_12345678',
        departmentCode: 'engineering',
        designationCode: 'senior_eng',
        branchId,
        joinedDate: '2027-01-02',
      },
      invalidBodies: [
        {
          commandId: 'cmd_emp_001',
          employeeCode: 'EMP-0001',
          contactRef: 'cnt_12345678',
          departmentCode: 'engineering',
          designationCode: 'senior_eng',
          branchId,
          joinedDate: '2027-01-02',
          tenantId: '99999999-9999-4999-8999-999999999999',
        },
        {
          commandId: 'cmd_emp_001',
          employeeCode: 'bad code',
          contactRef: 'cnt_12345678',
          departmentCode: 'engineering',
          designationCode: 'senior_eng',
          branchId,
          joinedDate: '2027-01-02',
        },
      ],
      expectedResponse: { employeeId: 'emp_12345678', status: 'active' },
    },
    {
      name: 'payroll run create',
      path: '/v1/payroll/runs',
      permission: 'payroll.run.create',
      validBody: {
        commandId: 'cmd_pay_001',
        period: '2027-01',
        currency: 'BDT',
        grossMinor: 100000,
        deductionMinor: 15000,
        netMinor: 85000,
        employeeCount: 10,
      },
      invalidBodies: [
        {
          commandId: 'cmd_pay_001',
          period: '2027-01',
          currency: 'BDT',
          grossMinor: 100000,
          deductionMinor: 15000,
          netMinor: 85000,
          employeeCount: 10,
          tenantId: '99999999-9999-4999-8999-999999999999',
        },
        {
          commandId: 'cmd_pay_001',
          period: '2027-01',
          currency: 'BDT',
          grossMinor: 100000,
          deductionMinor: 15000,
          netMinor: 90000,
          employeeCount: 10,
        },
      ],
      expectedResponse: { payrollRunId: 'pay_12345678', status: 'draft' },
    },
    {
      name: 'project task transition',
      path: '/v1/projects/tasks/transition',
      permission: 'project.task.transition',
      validBody: {
        taskId: 'tsk_12345678',
        commandId: 'cmd_tsk_001',
        expectedRevision: 0,
        nextStatus: 'in_progress',
      },
      invalidBodies: [
        {
          taskId: 'tsk_12345678',
          commandId: 'cmd_tsk_001',
          expectedRevision: 0,
          nextStatus: 'in_progress',
          tenantId: '99999999-9999-4999-8999-999999999999',
        },
        {
          taskId: 'tsk_12345678',
          commandId: 'cmd_tsk_001',
          expectedRevision: 0,
          nextStatus: 'invalid_state',
        },
      ],
      expectedResponse: { taskId: 'tsk_12345678', status: 'in_progress', revision: 1 },
    },
  ];

  // 1. Fail closed when resolvePermissions is missing on AuthPort
  {
    const { app, url } = await fixture({}, async () => {}, auth);
    try {
      for (const c of cases) {
        const res = await fetch(`${url}${c.path}`, {
          method: 'POST',
          headers,
          body: JSON.stringify(c.validBody),
        });
        assert.equal(res.status, 403, `${c.name}: missing resolvePermissions must 403`);
      }
    } finally {
      await app.close();
    }
  }

  // 2. Fail closed with 503 when authorized but erpPorts are unwired
  {
    const { app, url } = await fixture({}, async () => {}, authWithPermissions);
    try {
      for (const c of cases) {
        grantedPermissions = [c.permission];
        const res = await fetch(`${url}${c.path}`, {
          method: 'POST',
          headers,
          body: JSON.stringify(c.validBody),
        });
        assert.equal(res.status, 503, `${c.name}: unwired port must 503`);
      }
    } finally {
      await app.close();
    }
  }

  // 3. Full auth 401, RBAC 403, strict schema 400, and wired 200 delegation
  {
    const capturedPo: PurchaseOrderCreateInput[] = [];
    const capturedJe: JournalEntryCreateInput[] = [];
    const capturedEmp: EmployeeCreateInput[] = [];
    const capturedPay: PayrollRunCreateInput[] = [];
    const capturedTask: ProjectTaskTransitionInput[] = [];

    const purchaseOrderCreate: PurchaseOrderCreatePort = {
      create: async (input) => {
        capturedPo.push(input);
        return { purchaseOrderId: 'po_12345678', status: 'draft' };
      },
    };
    const journalEntryCreate: JournalEntryCreatePort = {
      create: async (input) => {
        capturedJe.push(input);
        return { journalEntryId: 'je_12345678', status: 'posted' };
      },
    };
    const employeeCreate: EmployeeCreatePort = {
      create: async (input) => {
        capturedEmp.push(input);
        return { employeeId: 'emp_12345678', status: 'active' };
      },
    };
    const payrollRunCreate: PayrollRunCreatePort = {
      create: async (input) => {
        capturedPay.push(input);
        return { payrollRunId: 'pay_12345678', status: 'draft' };
      },
    };
    const projectTaskTransition: ProjectTaskTransitionPort = {
      transition: async (input) => {
        capturedTask.push(input);
        return { taskId: input.request.taskId, status: input.request.nextStatus, revision: 1 };
      },
    };

    const { app, url } = await fixture(
      {},
      async () => {},
      authWithPermissions,
      undefined,
      undefined,
      undefined,
      {
        erpPorts: {
          purchaseOrderCreate,
          journalEntryCreate,
          employeeCreate,
          payrollRunCreate,
          projectTaskTransition,
        },
      },
    );
    try {
      for (const c of cases) {
        // 401 unauthenticated
        assert.equal(
          (
            await fetch(`${url}${c.path}`, {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify(c.validBody),
            })
          ).status,
          401,
          `${c.name}: unauthenticated must 401`,
        );

        // 403 missing permission
        grantedPermissions = ['crm.lead.read'];
        assert.equal(
          (
            await fetch(`${url}${c.path}`, {
              method: 'POST',
              headers,
              body: JSON.stringify(c.validBody),
            })
          ).status,
          403,
          `${c.name}: wrong permission must 403`,
        );

        // 400 strict schema validation
        grantedPermissions = [c.permission];
        for (const badBody of c.invalidBodies) {
          assert.equal(
            (
              await fetch(`${url}${c.path}`, {
                method: 'POST',
                headers,
                body: JSON.stringify(badBody),
              })
            ).status,
            400,
            `${c.name}: invalid body must 400`,
          );
        }

        // 200 wired success
        const ok = await fetch(`${url}${c.path}`, {
          method: 'POST',
          headers,
          body: JSON.stringify(c.validBody),
        });
        assert.equal(ok.status, 200, `${c.name}: valid authorized request must 200`);
        assert.deepEqual(await ok.json(), c.expectedResponse, `${c.name}: response body mismatch`);
      }

      assert.equal(capturedPo.length, 1);
      assert.deepEqual(capturedPo[0], {
        tenantId,
        branchId,
        userId,
        request: cases[0]!.validBody,
      });

      assert.equal(capturedJe.length, 1);
      assert.deepEqual(capturedJe[0], {
        tenantId,
        branchId,
        userId,
        request: cases[1]!.validBody,
      });

      assert.equal(capturedEmp.length, 1);
      assert.deepEqual(capturedEmp[0], {
        tenantId,
        branchId,
        userId,
        request: cases[2]!.validBody,
      });

      assert.equal(capturedPay.length, 1);
      assert.deepEqual(capturedPay[0], {
        tenantId,
        branchId,
        userId,
        request: cases[3]!.validBody,
      });

      assert.equal(capturedTask.length, 1);
      assert.deepEqual(capturedTask[0], {
        tenantId,
        branchId,
        userId,
        request: cases[4]!.validBody,
      });
    } finally {
      await app.close();
    }
  }
});

test('Slice 5 endpoints (POS, E-Commerce, Manufacturing) enforce auth, RBAC, strict schema, fail-closed 503, and wired 200', async () => {
  const userId = '22222222-2222-4222-8222-222222222222';
  const tenantId = '11111111-1111-4111-8111-111111111111';
  const branchId = '44444444-4444-4444-8444-444444444444';
  const productId = '66666666-6666-4666-8666-666666666666';
  const token = 'f'.repeat(64);
  let grantedPermissions: PermissionCode[] = [];
  const auth: AuthPort = {
    authenticate: async () => null,
    createSession: async () => ({ token, expiresAt: new Date(Date.now() + 60_000) }),
    resolveSession: async (candidate) =>
      candidate === token ? { userId, tenantIds: [tenantId] } : null,
    resolveContext: async (candidate, reqTenant, reqBranch) =>
      candidate === token && reqTenant === tenantId && reqBranch === branchId
        ? { userId, tenantId, branchId }
        : null,
    revokeSession: async () => false,
  };
  const authWithPermissions: AuthPort = {
    ...auth,
    resolvePermissions: async () => grantedPermissions,
  };
  const headers = {
    'content-type': 'application/json',
    cookie: `nirvor_session=${token}`,
    'x-tenant-id': tenantId,
    'x-branch-id': branchId,
  };

  const cases = [
    {
      name: 'POS sale',
      path: '/v1/pos/sales',
      permission: 'pos.sale.create' as PermissionCode,
      validBody: {
        commandId: 'cmd_pos_0001',
        registerCode: 'REG-01',
        paymentMethod: 'bkash',
        totalMinor: 250000,
        currency: 'BDT',
      },
      invalidBodies: [
        {
          commandId: 'cmd_pos_0001',
          registerCode: 'REG-01',
          paymentMethod: 'bkash',
          totalMinor: 250000,
          currency: 'BDT',
          tenantId: '99999999-9999-4999-8999-999999999999',
        },
        {
          commandId: 'cmd_pos_0001',
          registerCode: 'REG-01',
          paymentMethod: 'crypto',
          totalMinor: 250000,
          currency: 'BDT',
        },
        {
          commandId: 'cmd_pos_0001',
          registerCode: 'REG-01',
          paymentMethod: 'cash',
          totalMinor: -100,
          currency: 'BDT',
        },
      ],
      expectedResponse: { saleId: 'pos_12345678', status: 'completed' },
    },
    {
      name: 'E-Commerce order',
      path: '/v1/ecommerce/orders',
      permission: 'ecommerce.order.create' as PermissionCode,
      validBody: {
        commandId: 'cmd_ecom_0001',
        channel: 'web',
        courierCode: 'PATHAO',
        totalMinor: 185000,
        currency: 'BDT',
      },
      invalidBodies: [
        {
          commandId: 'cmd_ecom_0001',
          channel: 'web',
          totalMinor: 185000,
          currency: 'BDT',
          role: 'owner',
        },
        {
          commandId: 'cmd_ecom_0001',
          channel: 'instagram',
          totalMinor: 185000,
          currency: 'BDT',
        },
        {
          commandId: 'cmd_ecom_0001',
          channel: 'marketplace',
          totalMinor: 185.5,
          currency: 'BDT',
        },
      ],
      expectedResponse: { orderId: 'ecom_12345678', status: 'pending' },
    },
    {
      name: 'Manufacturing work order',
      path: '/v1/manufacturing/work-orders',
      permission: 'manufacturing.wo.create' as PermissionCode,
      validBody: {
        commandId: 'cmd_wo_00001',
        bomCode: 'BOM-2026-01',
        productId,
        targetQuantity: 50,
        dueDate: '2027-02-15',
      },
      invalidBodies: [
        {
          commandId: 'cmd_wo_00001',
          bomCode: 'BOM-2026-01',
          productId,
          targetQuantity: 50,
          dueDate: '2027-02-15',
          tenantId: '99999999-9999-4999-8999-999999999999',
        },
        {
          commandId: 'cmd_wo_00001',
          bomCode: 'BOM-2026-01',
          productId: 'not-a-uuid',
          targetQuantity: 50,
          dueDate: '2027-02-15',
        },
        {
          commandId: 'cmd_wo_00001',
          bomCode: 'BOM-2026-01',
          productId,
          targetQuantity: 0,
          dueDate: '2027-02-15',
        },
      ],
      expectedResponse: { workOrderId: 'wo_12345678', status: 'planned' },
    },
  ];

  // 1. Fail closed when resolvePermissions is missing on AuthPort
  {
    const { app, url } = await fixture({}, async () => {}, auth);
    try {
      for (const c of cases) {
        const res = await fetch(`${url}${c.path}`, {
          method: 'POST',
          headers,
          body: JSON.stringify(c.validBody),
        });
        assert.equal(res.status, 403, `${c.name}: missing resolvePermissions must 403`);
      }
    } finally {
      await app.close();
    }
  }

  // 2. Fail closed with 503 when authorized but ports are not wired
  {
    const { app, url } = await fixture({}, async () => {}, authWithPermissions);
    try {
      for (const c of cases) {
        grantedPermissions = [c.permission];
        const res = await fetch(`${url}${c.path}`, {
          method: 'POST',
          headers,
          body: JSON.stringify(c.validBody),
        });
        assert.equal(res.status, 503, `${c.name}: unwired port must 503`);
      }
    } finally {
      await app.close();
    }
  }

  // 3. Full auth 401, RBAC 403, strict schema 400, and wired 200 delegation
  {
    const capturedPos: PosSaleCreateInput[] = [];
    const capturedEcom: EcommerceOrderCreateInput[] = [];
    const capturedWo: WorkOrderCreateInput[] = [];

    const posSaleCreate: PosSaleCreatePort = {
      create: async (input) => {
        capturedPos.push(input);
        return { saleId: 'pos_12345678', status: 'completed' };
      },
    };
    const ecommerceOrderCreate: EcommerceOrderCreatePort = {
      create: async (input) => {
        capturedEcom.push(input);
        return { orderId: 'ecom_12345678', status: 'pending' };
      },
    };
    const workOrderCreate: WorkOrderCreatePort = {
      create: async (input) => {
        capturedWo.push(input);
        return { workOrderId: 'wo_12345678', status: 'planned' };
      },
    };

    const { app, url } = await fixture(
      {},
      async () => {},
      authWithPermissions,
      undefined,
      undefined,
      undefined,
      {
        erpPorts: {
          posSaleCreate,
          ecommerceOrderCreate,
          workOrderCreate,
        },
      },
    );
    try {
      for (const c of cases) {
        // 401 unauthenticated
        assert.equal(
          (
            await fetch(`${url}${c.path}`, {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify(c.validBody),
            })
          ).status,
          401,
          `${c.name}: unauthenticated must 401`,
        );

        // 403 missing permission
        grantedPermissions = ['crm.lead.read'];
        assert.equal(
          (
            await fetch(`${url}${c.path}`, {
              method: 'POST',
              headers,
              body: JSON.stringify(c.validBody),
            })
          ).status,
          403,
          `${c.name}: wrong permission must 403`,
        );

        // 400 strict schema validation
        grantedPermissions = [c.permission];
        for (const badBody of c.invalidBodies) {
          assert.equal(
            (
              await fetch(`${url}${c.path}`, {
                method: 'POST',
                headers,
                body: JSON.stringify(badBody),
              })
            ).status,
            400,
            `${c.name}: invalid body must 400`,
          );
        }

        // 200 wired success
        const ok = await fetch(`${url}${c.path}`, {
          method: 'POST',
          headers,
          body: JSON.stringify(c.validBody),
        });
        assert.equal(ok.status, 200, `${c.name}: valid authorized request must 200`);
        assert.deepEqual(await ok.json(), c.expectedResponse, `${c.name}: response body mismatch`);
      }

      assert.equal(capturedPos.length, 1);
      assert.deepEqual(capturedPos[0], {
        tenantId,
        branchId,
        userId,
        request: cases[0]!.validBody,
      });

      assert.equal(capturedEcom.length, 1);
      assert.deepEqual(capturedEcom[0], {
        tenantId,
        branchId,
        userId,
        request: cases[1]!.validBody,
      });

      assert.equal(capturedWo.length, 1);
      assert.deepEqual(capturedWo[0], {
        tenantId,
        branchId,
        userId,
        request: cases[2]!.validBody,
      });
    } finally {
      await app.close();
    }
  }
});

test('8 paginated GET endpoints enforce auth, RBAC, paginationQuerySchema, 503 unwired, and 200 delegation', async () => {
  const userId = '22222222-2222-4222-8222-222222222222';
  const tenantId = '11111111-1111-4111-8111-111111111111';
  const branchId = '44444444-4444-4444-8444-444444444444';
  const token = 'f'.repeat(64);
  let grantedPermissions: PermissionCode[] = [];
  const auth: AuthPort = {
    authenticate: async () => null,
    createSession: async () => ({ token, expiresAt: new Date(Date.now() + 60_000) }),
    resolveSession: async (candidate) =>
      candidate === token ? { userId, tenantIds: [tenantId] } : null,
    resolveContext: async (candidate, reqTenant, reqBranch) =>
      candidate === token && reqTenant === tenantId && reqBranch === branchId
        ? { userId, tenantId, branchId }
        : null,
    revokeSession: async () => false,
  };
  const authWithPermissions: AuthPort = {
    ...auth,
    resolvePermissions: async () => grantedPermissions,
  };
  const headers = {
    cookie: `nirvor_session=${token}`,
    'x-tenant-id': tenantId,
    'x-branch-id': branchId,
  };

  type ReadCase = {
    name: string;
    path: string;
    permission: PermissionCode;
    wrongPermission: PermissionCode;
    portKey:
      | 'salesOrdersList'
      | 'inventoryProductsList'
      | 'crmLeadsList'
      | 'purchaseOrdersList'
      | 'journalEntriesList'
      | 'employeesList'
      | 'payrollRunsList'
      | 'projectTasksList';
  };

  const cases: ReadCase[] = [
    {
      name: 'GET /v1/sales/orders',
      path: '/v1/sales/orders',
      permission: 'sales.order.read',
      wrongPermission: 'crm.lead.read',
      portKey: 'salesOrdersList',
    },
    {
      name: 'GET /v1/inventory/products',
      path: '/v1/inventory/products',
      permission: 'inventory.stock.read',
      wrongPermission: 'sales.order.read',
      portKey: 'inventoryProductsList',
    },
    {
      name: 'GET /v1/crm/leads',
      path: '/v1/crm/leads',
      permission: 'crm.lead.read',
      wrongPermission: 'sales.order.read',
      portKey: 'crmLeadsList',
    },
    {
      name: 'GET /v1/procurement/purchase-orders',
      path: '/v1/procurement/purchase-orders',
      permission: 'procurement.po.read',
      wrongPermission: 'sales.order.read',
      portKey: 'purchaseOrdersList',
    },
    {
      name: 'GET /v1/finance/journal-entries',
      path: '/v1/finance/journal-entries',
      permission: 'finance.journal.read',
      wrongPermission: 'sales.order.read',
      portKey: 'journalEntriesList',
    },
    {
      name: 'GET /v1/hr/employees',
      path: '/v1/hr/employees',
      permission: 'hr.employee.read',
      wrongPermission: 'sales.order.read',
      portKey: 'employeesList',
    },
    {
      name: 'GET /v1/payroll/runs',
      path: '/v1/payroll/runs',
      permission: 'payroll.run.read',
      wrongPermission: 'sales.order.read',
      portKey: 'payrollRunsList',
    },
    {
      name: 'GET /v1/projects/tasks',
      path: '/v1/projects/tasks',
      permission: 'project.task.read',
      wrongPermission: 'sales.order.read',
      portKey: 'projectTasksList',
    },
  ];

  // 1. Fail closed when resolvePermissions is missing on AuthPort
  {
    const { app, url } = await fixture({}, async () => {}, auth);
    try {
      for (const c of cases) {
        const res = await fetch(`${url}${c.path}`, { headers });
        assert.equal(res.status, 403, `${c.name}: missing resolvePermissions must 403`);
      }
    } finally {
      await app.close();
    }
  }

  // 2. Fail closed with 503 when authorized but read ports are not wired
  {
    const { app, url } = await fixture({}, async () => {}, authWithPermissions);
    try {
      for (const c of cases) {
        grantedPermissions = [c.permission];
        const res = await fetch(`${url}${c.path}`, { headers });
        assert.equal(res.status, 503, `${c.name}: unwired read port must 503`);
      }
    } finally {
      await app.close();
    }
  }

  // 3. Full auth 401, RBAC 403, strict paginationQuerySchema 400, and wired 200 delegation
  {
    const captured = new Map<string, PaginatedListInput[]>();
    const makePort = (key: string): PaginatedListPort => ({
      list: async (input) => {
        const list = captured.get(key) ?? [];
        list.push(input);
        captured.set(key, list);
        return {
          items: [{ id: `${key}_1` }],
          page: input.query.page,
          pageSize: input.query.pageSize,
          total: 1,
        };
      },
    });

    const { app, url } = await fixture(
      {},
      async () => {},
      authWithPermissions,
      undefined,
      undefined,
      undefined,
      {
        erpPorts: {
          salesOrdersList: makePort('salesOrdersList'),
          inventoryProductsList: makePort('inventoryProductsList'),
          crmLeadsList: makePort('crmLeadsList'),
          purchaseOrdersList: makePort('purchaseOrdersList'),
          journalEntriesList: makePort('journalEntriesList'),
          employeesList: makePort('employeesList'),
          payrollRunsList: makePort('payrollRunsList'),
          projectTasksList: makePort('projectTasksList'),
        },
      },
    );
    try {
      const invalidQueries = [
        '?page=0',
        '?page=10001',
        '?pageSize=0',
        '?pageSize=101',
        '?page=1.5',
        '?limit=10',
        '?offset=0',
        `?tenantId=${tenantId}`,
      ];

      for (const c of cases) {
        // 401 unauthenticated
        assert.equal(
          (await fetch(`${url}${c.path}`)).status,
          401,
          `${c.name}: unauthenticated must 401`,
        );

        // 403 missing permission
        grantedPermissions = [c.wrongPermission];
        assert.equal(
          (await fetch(`${url}${c.path}`, { headers })).status,
          403,
          `${c.name}: wrong permission must 403`,
        );

        // 400 invalid pagination query
        grantedPermissions = [c.permission];
        for (const qs of invalidQueries) {
          assert.equal(
            (await fetch(`${url}${c.path}${qs}`, { headers })).status,
            400,
            `${c.name}: invalid query ${qs} must 400`,
          );
        }

        // 200 default query -> page=1, pageSize=20
        const okDefault = await fetch(`${url}${c.path}`, { headers });
        assert.equal(okDefault.status, 200, `${c.name}: default query must 200`);
        assert.deepEqual(await okDefault.json(), {
          items: [{ id: `${c.portKey}_1` }],
          page: 1,
          pageSize: 20,
          total: 1,
        });

        // 200 explicit valid query
        const okExplicit = await fetch(`${url}${c.path}?page=2&pageSize=10&search=alpha`, {
          headers,
        });
        assert.equal(okExplicit.status, 200, `${c.name}: explicit query must 200`);
        assert.deepEqual(await okExplicit.json(), {
          items: [{ id: `${c.portKey}_1` }],
          page: 2,
          pageSize: 10,
          total: 1,
        });

        const calls = captured.get(c.portKey) ?? [];
        assert.equal(calls.length, 2, `${c.name}: expected exactly 2 delegated calls`);
        assert.deepEqual(calls[0], {
          tenantId,
          branchId,
          userId,
          query: { page: 1, pageSize: 20 },
        });
        assert.deepEqual(calls[1], {
          tenantId,
          branchId,
          userId,
          query: { page: 2, pageSize: 10, search: 'alpha' },
        });
      }
    } finally {
      await app.close();
    }
  }
});
