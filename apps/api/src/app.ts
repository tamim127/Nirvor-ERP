import 'reflect-metadata';
import {
  Catch,
  BadRequestException,
  ForbiddenException,
  Body,
  Controller,
  Get,
  HttpException,
  HttpCode,
  Inject,
  Injectable,
  Module,
  Post,
  Req,
  Res,
  ServiceUnavailableException,
  SetMetadata,
  UnauthorizedException,
  type ArgumentsHost,
  type CanActivate,
  type ExecutionContext,
  type ExceptionFilter,
  type Type,
} from '@nestjs/common';
import { NestFactory, Reflector } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { Request, Response } from 'express';
import helmet from 'helmet';
import {
  crmLeadTransitionRequestSchema,
  inventoryAdjustRequestSchema,
  loginRequestSchema,
  salesOrderCreateRequestSchema,
  sessionTokenSchema,
  switchContextRequestSchema,
  tenantIdSchema,
  type AuthorizedRequestContext,
  type Configuration,
  type CrmLeadTransitionRequest,
  type HealthResponse,
  type InventoryAdjustRequest,
  type PermissionCode,
  type SalesOrderCreateRequest,
} from '@nirvor/contracts';
import {
  createAuthLimiter,
  createAuthRateLimitKey,
  DEFAULT_AUTH_RATE_LIMIT,
  DEFAULT_AUTH_RATE_WINDOW_MS,
  requestControls,
  sendError,
  type EventSink,
  type RateLimiterStore,
} from './controls.js';
import type { NextFunction } from 'express';

const publicKey = 'nirvor.public';
const scopedSessionKey = 'nirvor.scopedSession';
const sessionOnlyKey = 'nirvor.sessionOnly';
const permissionKey = 'nirvor.permission';
const probeToken = Symbol('database.probe');
const authToken = Symbol('authentication.port');
const appConfigToken = Symbol('app.config');
const authLimiterToken = Symbol('auth.rate.limiter');
export const crmLeadTransitionToken = Symbol('crm.lead.transition.port');
export const salesOrderCreateToken = Symbol('sales.order.create.port');
export const inventoryAdjustToken = Symbol('inventory.adjust.port');

export const PRODUCTION_SESSION_COOKIE = '__Host-nirvor_session';
export const DEV_SESSION_COOKIE = 'nirvor_session';

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
const DEFAULT_DEV_ORIGINS = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:4000',
  'http://127.0.0.1:4000',
];

export interface CreateAppOptions {
  readonly allowedOrigins?: readonly string[];
  readonly authLimiter?: RateLimiterStore;
  readonly authRateLimit?: number;
  readonly authRateWindowMs?: number;
  readonly rateLimiter?: RateLimiterStore;
}

interface AuthLimiterConfig {
  readonly store: RateLimiterStore;
  readonly windowMs: number;
}

export const PublicEndpoint = () => SetMetadata(publicKey, true);
export const RequirePermission = (permission: PermissionCode) =>
  SetMetadata(permissionKey, permission);

export interface AuthPort {
  authenticate(email: string, password: string): Promise<{ userId: string } | null>;
  createSession(userId: string): Promise<{ token: string; expiresAt: Date }>;
  resolveSession(token: string): Promise<{ userId: string; tenantIds: string[] } | null>;
  resolveContext(
    token: string,
    tenantId: string,
    branchId: string,
  ): Promise<{ userId: string; tenantId: string; branchId: string } | null>;
  resolvePermissions?(
    userId: string,
    tenantId: string,
    branchId: string,
  ): Promise<PermissionCode[]>;
  revokeSession(token: string): Promise<boolean>;
}

export interface CrmLeadTransitionInput {
  readonly tenantId: string;
  readonly branchId: string;
  readonly userId: string;
  readonly request: CrmLeadTransitionRequest;
}

export interface CrmLeadTransitionPort {
  transition(input: CrmLeadTransitionInput): Promise<unknown>;
}

export interface SalesOrderCreateInput {
  readonly tenantId: string;
  readonly branchId: string;
  readonly userId: string;
  readonly request: SalesOrderCreateRequest;
}

export interface SalesOrderCreatePort {
  create(input: SalesOrderCreateInput): Promise<{ orderId: string; status: string }>;
}

export interface InventoryAdjustInput {
  readonly tenantId: string;
  readonly branchId: string;
  readonly userId: string;
  readonly request: InventoryAdjustRequest;
}

export interface InventoryAdjustPort {
  adjust(input: InventoryAdjustInput): Promise<{ ledgerEntryId: string; deltaQuantity: number }>;
}

type AuthenticatedSession = {
  token: string;
  userId: string;
  tenantIds: string[];
};

type AuthenticatedRequest = Request & {
  auth?: AuthorizedRequestContext;
  authSession?: AuthenticatedSession;
};

function sessionCookieName(isProduction: boolean): string {
  return isProduction ? PRODUCTION_SESSION_COOKIE : DEV_SESSION_COOKIE;
}

function sessionCookie(request: Request, isProduction: boolean): string | undefined {
  const header = request.headers.cookie;
  if (!header) return undefined;
  const targetName = sessionCookieName(isProduction);
  let seen = false;
  let found: string | undefined;
  for (const item of header.split(';')) {
    const [name, ...value] = item.trim().split('=');
    if (name === targetName) {
      // Fail closed on duplicate session cookies to prevent cookie-tossing/smuggling ambiguity.
      if (seen) return undefined;
      seen = true;
      found = value.join('=') || undefined;
    }
  }
  return found;
}

function setSessionCookie(
  response: Response,
  token: string,
  maxAge: number,
  isProduction: boolean,
): void {
  const cookieName = sessionCookieName(isProduction);
  const secure = isProduction ? '; Secure' : '';
  response.setHeader(
    'Set-Cookie',
    `${cookieName}=${token}; Max-Age=${maxAge}; Path=/; HttpOnly; SameSite=Strict${secure}`,
  );
}

function parseAllowedOrigins(
  config: Configuration,
  configuredOrigins?: readonly string[],
): Set<string> {
  const raw =
    configuredOrigins ??
    (process.env.ALLOWED_ORIGINS
      ? process.env.ALLOWED_ORIGINS.split(',')
          .map((item) => item.trim())
          .filter(Boolean)
      : undefined);
  const origins = new Set<string>();
  const source = raw ?? (config.NODE_ENV === 'production' ? [] : DEFAULT_DEV_ORIGINS);
  for (const entry of source) {
    try {
      origins.add(new URL(entry).origin);
    } catch {
      // Ignore malformed entries; fail closed on origin matching.
    }
  }
  return origins;
}

function extractRequestOrigin(request: Request): { present: boolean; origin: string | null } {
  const originHeader = request.headers.origin;
  const rawOrigin = Array.isArray(originHeader) ? originHeader[0] : originHeader;
  if (rawOrigin !== undefined) {
    const trimmed = rawOrigin.trim();
    if (!trimmed || trimmed === 'null') return { present: true, origin: null };
    try {
      return { present: true, origin: new URL(trimmed).origin };
    } catch {
      return { present: true, origin: null };
    }
  }
  const refererHeader = request.headers.referer;
  const rawReferer = Array.isArray(refererHeader) ? refererHeader[0] : refererHeader;
  if (rawReferer !== undefined) {
    const trimmed = rawReferer.trim();
    if (!trimmed) return { present: true, origin: null };
    try {
      return { present: true, origin: new URL(trimmed).origin };
    } catch {
      return { present: true, origin: null };
    }
  }
  return { present: false, origin: null };
}

function csrfOriginGuard(config: Configuration, configuredOrigins?: readonly string[]) {
  const allowedOrigins = parseAllowedOrigins(config, configuredOrigins);
  return (request: Request, response: Response, next: NextFunction): void => {
    if (!MUTATING_METHODS.has(request.method.toUpperCase())) {
      next();
      return;
    }
    const { present, origin } = extractRequestOrigin(request);
    if (!present) {
      next();
      return;
    }
    if (!origin) {
      sendError(response, 403, 'CSRF_ORIGIN_REJECTED', 'Cross-origin request rejected.');
      return;
    }
    if (allowedOrigins.has(origin)) {
      next();
      return;
    }
    const hostHeader = request.headers.host;
    const host = Array.isArray(hostHeader) ? hostHeader[0] : hostHeader;
    if (host) {
      try {
        if (new URL(origin).host.toLowerCase() === host.toLowerCase()) {
          next();
          return;
        }
      } catch {
        // Fall through to rejection.
      }
    }
    sendError(response, 403, 'CSRF_ORIGIN_REJECTED', 'Cross-origin request rejected.');
  };
}

function resolveExceptionStatus(exception: unknown): number {
  if (exception instanceof HttpException) return exception.getStatus();
  if (exception && typeof exception === 'object') {
    const record = exception as {
      statusCode?: unknown;
      status?: unknown;
      name?: unknown;
      code?: unknown;
    };
    if (record.statusCode === 409 || record.status === 409) return 409;
    if (record.name === 'RepositoryConflictError') return 409;
    if (record.code === '23505') return 409;
  }
  return 500;
}

@Injectable()
class AuthenticationGuard implements CanActivate {
  constructor(
    @Inject(Reflector) private readonly reflector: Reflector,
    @Inject(authToken) private readonly auth: AuthPort | undefined,
    @Inject(appConfigToken) private readonly config: Configuration,
  ) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (
      this.reflector.getAllAndOverride<boolean>(publicKey, [
        context.getHandler(),
        context.getClass(),
      ])
    )
      return true;
    if (!this.auth) throw new UnauthorizedException();
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = sessionCookie(request, this.config.NODE_ENV === 'production');
    if (!token || !sessionTokenSchema.safeParse(token).success) throw new UnauthorizedException();
    const session = await this.auth.resolveSession(token);
    if (!session) throw new UnauthorizedException();
    const isSessionOnly = this.reflector.get<boolean>(sessionOnlyKey, context.getHandler());
    if (isSessionOnly) {
      request.authSession = { token, userId: session.userId, tenantIds: session.tenantIds };
      return true;
    }
    // Authentication alone never grants access to an unspecified business action.
    // Routes must opt into either a granular @RequirePermission policy or scoped session inspection.
    const requiredPermission = this.reflector.getAllAndOverride<PermissionCode | undefined>(
      permissionKey,
      [context.getHandler(), context.getClass()],
    );
    const isScopedSession = this.reflector.get<boolean>(scopedSessionKey, context.getHandler());
    if (!requiredPermission && !isScopedSession) throw new ForbiddenException();
    const requestedTenant = request.headers['x-tenant-id'];
    const requestedValue = Array.isArray(requestedTenant) ? requestedTenant[0] : requestedTenant;
    const tenantId =
      requestedValue ?? (session.tenantIds.length === 1 ? session.tenantIds[0] : undefined);
    if (!tenantId || !tenantIdSchema.safeParse(tenantId).success)
      throw new BadRequestException('An active workspace is required.');
    if (!session.tenantIds.includes(tenantId)) throw new UnauthorizedException();
    const requestedBranch = request.headers['x-branch-id'];
    const branchId = Array.isArray(requestedBranch) ? requestedBranch[0] : requestedBranch;
    if (!branchId || !tenantIdSchema.safeParse(branchId).success)
      throw new BadRequestException('An active branch is required.');
    const authorized = await this.auth.resolveContext(token, tenantId, branchId);
    if (!authorized) throw new UnauthorizedException();
    if (requiredPermission) {
      if (!this.auth.resolvePermissions) throw new ForbiddenException();
      const permissions = await this.auth.resolvePermissions(
        authorized.userId,
        authorized.tenantId,
        authorized.branchId,
      );
      const permissionSet = new Set<string>(permissions);
      if (!permissionSet.has(requiredPermission)) throw new ForbiddenException();
      request.auth = { ...authorized, permissions: permissionSet };
    } else {
      request.auth = { ...authorized, permissions: new Set() };
    }
    return true;
  }
}

@Catch()
class SafeErrorFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const status = resolveExceptionStatus(exception);
    const known: Record<number, [string, string]> = {
      400: ['INVALID_REQUEST', 'Request is invalid.'],
      401: ['AUTHENTICATION_REQUIRED', 'Authentication is required.'],
      403: ['FORBIDDEN', 'You do not have access to this action.'],
      404: ['NOT_FOUND', 'Resource not found.'],
      409: ['CONFLICT', 'Request conflicts with the current state.'],
      413: ['PAYLOAD_TOO_LARGE', 'Request payload is too large.'],
      429: ['RATE_LIMITED', 'Too many requests. Try again later.'],
      503: ['UNAVAILABLE', 'Service is not ready.'],
      504: ['GATEWAY_TIMEOUT', 'Request timed out.'],
    };
    const [code, message] = known[status] ?? ['INTERNAL_ERROR', 'An unexpected error occurred.'];
    sendError(response, status, code, message);
  }
}

@Controller('health')
class HealthController {
  constructor(@Inject(probeToken) private readonly probe: () => Promise<void>) {}
  @Get()
  @PublicEndpoint()
  root(): HealthResponse {
    return { status: 'ok' };
  }

  @Get('live')
  @PublicEndpoint()
  live(): HealthResponse {
    return { status: 'ok' };
  }

  @Get('ready')
  @PublicEndpoint()
  async ready(): Promise<HealthResponse> {
    try {
      await this.probe();
      return { status: 'ready' };
    } catch {
      throw new ServiceUnavailableException();
    }
  }
}

@Controller('auth')
class AuthController {
  constructor(
    @Inject(authToken) private readonly auth: AuthPort | undefined,
    @Inject(appConfigToken) private readonly config: Configuration,
    @Inject(authLimiterToken) private readonly authLimiter: AuthLimiterConfig,
  ) {}

  @Post('login')
  @HttpCode(200)
  @PublicEndpoint()
  async login(
    @Req() request: Request,
    @Body() body: unknown,
    @Res({ passthrough: true }) response: Response,
  ) {
    if (!this.auth) throw new ServiceUnavailableException();
    const parsed = loginRequestSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException();
    const rateKey = createAuthRateLimitKey(request.socket.remoteAddress, parsed.data.email);
    if (!this.authLimiter.store.allow(rateKey)) {
      response.setHeader('Retry-After', Math.ceil(this.authLimiter.windowMs / 1000));
      throw new HttpException('Too many login attempts.', 429);
    }
    const identity = await this.auth.authenticate(parsed.data.email, parsed.data.password);
    if (!identity) throw new UnauthorizedException();
    const session = await this.auth.createSession(identity.userId);
    setSessionCookie(response, session.token, 8 * 60 * 60, this.config.NODE_ENV === 'production');
    return { authenticated: true };
  }

  @Post('logout')
  @HttpCode(200)
  @PublicEndpoint()
  async logout(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    const isProduction = this.config.NODE_ENV === 'production';
    const token = sessionCookie(request, isProduction);
    if (token && this.auth) await this.auth.revokeSession(token);
    setSessionCookie(response, '', 0, isProduction);
    return { authenticated: false };
  }

  @Get('session')
  @SetMetadata(scopedSessionKey, true)
  session(@Req() request: AuthenticatedRequest) {
    if (!request.auth) throw new UnauthorizedException();
    return { userId: request.auth.userId, tenantIds: [request.auth.tenantId] };
  }
}

@Controller('v1/auth')
class AuthV1Controller {
  constructor(@Inject(authToken) private readonly auth: AuthPort | undefined) {}

  @Post('switch-context')
  @HttpCode(200)
  @SetMetadata(sessionOnlyKey, true)
  async switchContext(@Req() request: AuthenticatedRequest, @Body() body: unknown) {
    if (!this.auth) throw new ServiceUnavailableException();
    const session = request.authSession;
    if (!session) throw new UnauthorizedException();
    const parsed = switchContextRequestSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException();
    const { tenantId, branchId } = parsed.data;
    if (!session.tenantIds.includes(tenantId)) throw new ForbiddenException();
    const authorized = await this.auth.resolveContext(session.token, tenantId, branchId);
    if (!authorized) throw new ForbiddenException();
    return { tenantId: authorized.tenantId, branchId: authorized.branchId };
  }
}

@Controller('v1/crm/leads')
class CrmLeadController {
  constructor(
    @Inject(crmLeadTransitionToken)
    private readonly crmLeadTransition: CrmLeadTransitionPort | undefined,
  ) {}

  @Post('transition')
  @HttpCode(200)
  @RequirePermission('crm.lead.transition')
  async transition(@Req() request: AuthenticatedRequest, @Body() body: unknown) {
    if (!request.auth) throw new UnauthorizedException();
    if (!this.crmLeadTransition) throw new ServiceUnavailableException();
    const parsed = crmLeadTransitionRequestSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException();
    return this.crmLeadTransition.transition({
      tenantId: request.auth.tenantId,
      branchId: request.auth.branchId,
      userId: request.auth.userId,
      request: parsed.data,
    });
  }
}

@Controller('v1/sales/orders')
class SalesOrderController {
  constructor(
    @Inject(salesOrderCreateToken)
    private readonly salesOrderCreate: SalesOrderCreatePort | undefined,
  ) {}

  @Post()
  @HttpCode(200)
  @RequirePermission('sales.order.create')
  async create(@Req() request: AuthenticatedRequest, @Body() body: unknown) {
    if (!request.auth) throw new UnauthorizedException();
    if (!this.salesOrderCreate) throw new ServiceUnavailableException();
    const parsed = salesOrderCreateRequestSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException();
    return this.salesOrderCreate.create({
      tenantId: request.auth.tenantId,
      branchId: request.auth.branchId,
      userId: request.auth.userId,
      request: parsed.data,
    });
  }
}

@Controller('v1/inventory')
class InventoryController {
  constructor(
    @Inject(inventoryAdjustToken)
    private readonly inventoryAdjust: InventoryAdjustPort | undefined,
  ) {}

  @Post('adjust')
  @HttpCode(200)
  @RequirePermission('inventory.stock.adjust')
  async adjust(@Req() request: AuthenticatedRequest, @Body() body: unknown) {
    if (!request.auth) throw new UnauthorizedException();
    if (!this.inventoryAdjust) throw new ServiceUnavailableException();
    const parsed = inventoryAdjustRequestSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException();
    return this.inventoryAdjust.adjust({
      tenantId: request.auth.tenantId,
      branchId: request.auth.branchId,
      userId: request.auth.userId,
      request: parsed.data,
    });
  }
}

export async function createApp(
  config: Configuration,
  probe: () => Promise<void>,
  sink: EventSink = (event) => console.log(JSON.stringify(event)),
  additionalControllers: Type[] = [],
  auth?: AuthPort,
  crmLeadTransition?: CrmLeadTransitionPort,
  salesOrderCreate?: SalesOrderCreatePort,
  inventoryAdjust?: InventoryAdjustPort,
  options: CreateAppOptions = {},
): Promise<NestExpressApplication> {
  const authWindowMs = options.authRateWindowMs ?? DEFAULT_AUTH_RATE_WINDOW_MS;
  const authLimiterConfig: AuthLimiterConfig = {
    store:
      options.authLimiter ??
      createAuthLimiter(options.authRateLimit ?? DEFAULT_AUTH_RATE_LIMIT, authWindowMs),
    windowMs: authWindowMs,
  };
  @Module({
    controllers: [
      HealthController,
      AuthController,
      AuthV1Controller,
      CrmLeadController,
      SalesOrderController,
      InventoryController,
      ...additionalControllers,
    ],
    providers: [
      { provide: probeToken, useValue: probe },
      { provide: authToken, useValue: auth },
      { provide: appConfigToken, useValue: config },
      { provide: authLimiterToken, useValue: authLimiterConfig },
      { provide: crmLeadTransitionToken, useValue: crmLeadTransition },
      { provide: salesOrderCreateToken, useValue: salesOrderCreate },
      { provide: inventoryAdjustToken, useValue: inventoryAdjust },
    ],
  })
  class FoundationModule {}
  const app = await NestFactory.create<NestExpressApplication>(FoundationModule, {
    logger: false,
    bodyParser: false,
  });
  app.disable('x-powered-by');
  app.set('trust proxy', false);
  app.use(helmet());
  app.use(requestControls(config, sink, options.rateLimiter));
  app.use(csrfOriginGuard(config, options.allowedOrigins));
  app.useBodyParser('json', { limit: '16kb', strict: true });
  app.useGlobalGuards(new AuthenticationGuard(app.get(Reflector), auth, config));
  app.useGlobalFilters(new SafeErrorFilter());
  const server = app.getHttpServer() as import('node:http').Server;
  server.headersTimeout = 10000;
  server.requestTimeout = 15000;
  server.keepAliveTimeout = 5000;
  server.maxRequestsPerSocket = 1000;
  await app.init();
  return app;
}
