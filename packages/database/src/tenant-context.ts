import type { Pool, PoolClient } from 'pg';
import {
  tenantIdSchema,
  type AuthorizedRequestContext,
  type AuthorizedTenantContext,
} from '@nirvor/contracts';

export async function withTenant<T>(
  pool: Pool,
  context: AuthorizedTenantContext,
  work: (client: PoolClient) => Promise<T>,
): Promise<T> {
  const tenantId = tenantIdSchema.parse(context.tenantId);
  const client = await pool.connect();
  let discard = false;
  try {
    await client.query('BEGIN');
    await client.query("SELECT set_config('app.tenant_id', $1, true)", [tenantId]);
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    try {
      await client.query('ROLLBACK');
    } catch {
      discard = true;
    }
    throw error;
  } finally {
    client.release(discard);
  }
}

export async function withAuthorizedTenant<T>(
  pool: Pool,
  context: AuthorizedRequestContext,
  work: (client: PoolClient) => Promise<T>,
): Promise<T> {
  tenantIdSchema.parse(context.tenantId);
  tenantIdSchema.parse(context.branchId);
  return withTenant(pool, context, work);
}
