'use client';

import {
  ApiError,
  type AuthSessionResponse,
  apiFetchSession,
  apiLogin,
  apiLogout,
} from './api-client';

export type AuthSessionSource = 'api' | 'unavailable';

export interface NirvorUserSession {
  fullName: string;
  email: string;
  role: string;
  organizationName: string;
  branchName: string;
  planName: string;
  selectedModules: string[];
  signedInAt: string;
  tenantId?: string;
  branchId?: string;
  source?: 'api' | 'demo';
}

export interface AuthActionResult<T = NirvorUserSession | null> {
  ok: boolean;
  source: AuthSessionSource;
  session?: T;
  error?: string;
  status?: number;
}

const SESSION_KEY = 'nirvor.auth.session.v1';

let clientReady = false;
let memorySession: NirvorUserSession | null | undefined;

export const DEFAULT_DEMO_SESSION: NirvorUserSession = {
  fullName: 'Ahmed Rahman',
  email: 'ahmed@abctrading.com',
  role: 'System Admin',
  organizationName: 'ABC Trading Ltd.',
  branchName: 'Head Office, Dhaka',
  planName: 'Professional Plan',
  selectedModules: ['sales', 'purchase', 'inventory', 'accounting', 'hr'],
  signedInAt: '2027-01-01T09:00:00.000Z',
};

export function isSessionClientReady(): boolean {
  return clientReady;
}

export function markSessionClientReady(): void {
  clientReady = true;
}

export function getAuthSession(): NirvorUserSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) {
      memorySession = null;
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<NirvorUserSession>;
    if (!parsed.email || !parsed.fullName) {
      memorySession = null;
      return null;
    }
    const resolved: NirvorUserSession = {
      ...DEFAULT_DEMO_SESSION,
      ...parsed,
    };
    memorySession = resolved;
    return resolved;
  } catch {
    memorySession = null;
    return null;
  }
}

export function getCachedAuthSession(): NirvorUserSession | null {
  if (!clientReady) return null;
  if (memorySession !== undefined) return memorySession;
  return getAuthSession();
}

export function saveAuthSession(session: Partial<NirvorUserSession>): NirvorUserSession {
  const existing = getAuthSession() ?? DEFAULT_DEMO_SESSION;
  const next: NirvorUserSession = {
    ...existing,
    ...session,
    signedInAt: new Date().toISOString(),
  };
  memorySession = next;
  clientReady = true;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(next));
    } catch {
      /* Storage may be unavailable in restricted contexts. */
    }
    window.dispatchEvent(new CustomEvent('nirvor:sessionchange', { detail: next }));
  }
  return next;
}

export function clearAuthSession(): void {
  memorySession = null;
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    /* Storage may be unavailable. */
  }
  window.dispatchEvent(new CustomEvent('nirvor:sessionchange', { detail: null }));
}

function isUnavailableError(error: ApiError): boolean {
  return error.status === 0 || error.status === 408 || error.status >= 500;
}

function mapApiSessionToLocal(
  payload: AuthSessionResponse,
  fallbackEmail?: string,
): NirvorUserSession | null {
  const email = payload.user?.email ?? payload.email ?? fallbackEmail;
  if (!email) return null;
  const fullName =
    payload.user?.fullName ?? payload.fullName ?? email.split('@')[0]?.trim() ?? 'User';
  const role = payload.user?.role ?? payload.role ?? 'Member';
  const session: NirvorUserSession = {
    fullName,
    email,
    role,
    organizationName: payload.organizationName ?? '',
    branchName: payload.branchName ?? '',
    planName: payload.planName ?? '',
    selectedModules: Array.isArray(payload.selectedModules) ? payload.selectedModules : [],
    signedInAt: new Date().toISOString(),
    source: 'api',
  };
  if (payload.tenantId) session.tenantId = payload.tenantId;
  if (payload.branchId) session.branchId = payload.branchId;
  return session;
}

function cacheApiSession(session: NirvorUserSession): void {
  memorySession = session;
  clientReady = true;
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    /* Storage may be unavailable in restricted contexts. */
  }
}

/**
 * Authenticates against the live NestJS backend (`POST /auth/login`).
 * Returns `source: 'api'` when the server responded, or `source: 'unavailable'` when offline/unreachable.
 */
export async function loginWithApi(
  email: string,
  password: string,
): Promise<AuthActionResult<NirvorUserSession>> {
  try {
    const response = await apiLogin(email, password);
    const session = mapApiSessionToLocal(response, email);
    if (!session) {
      return {
        ok: false,
        source: 'api',
        error: 'Authentication response did not include user session details.',
      };
    }
    cacheApiSession(session);
    return { ok: true, source: 'api', session };
  } catch (error) {
    if (error instanceof ApiError) {
      return {
        ok: false,
        source: isUnavailableError(error) ? 'unavailable' : 'api',
        error: error.message,
        status: error.status,
      };
    }
    return {
      ok: false,
      source: 'unavailable',
      error: 'Unable to reach the authentication server.',
    };
  }
}

/**
 * Signs out against the live backend (`POST /auth/logout`) and always clears the local UI cache.
 */
export async function logoutWithApi(): Promise<AuthActionResult<null>> {
  try {
    await apiLogout();
    clearAuthSession();
    return { ok: true, source: 'api', session: null };
  } catch (error) {
    clearAuthSession();
    if (error instanceof ApiError) {
      return {
        ok: false,
        source: isUnavailableError(error) ? 'unavailable' : 'api',
        session: null,
        error: error.message,
        status: error.status,
      };
    }
    return {
      ok: false,
      source: 'unavailable',
      session: null,
      error: 'Unable to reach the authentication server.',
    };
  }
}

/**
 * Verifies the active HTTP-only cookie session against the live backend (`GET /auth/session`).
 * Never claims a localStorage cache entry is a verified backend session.
 */
export async function syncSessionFromApi(): Promise<AuthActionResult<NirvorUserSession | null>> {
  try {
    const response = await apiFetchSession();
    if (response.authenticated === false) {
      clearAuthSession();
      clientReady = true;
      return { ok: true, source: 'api', session: null };
    }
    const session = mapApiSessionToLocal(response);
    if (!session) {
      clearAuthSession();
      clientReady = true;
      return { ok: true, source: 'api', session: null };
    }
    cacheApiSession(session);
    return { ok: true, source: 'api', session };
  } catch (error) {
    clientReady = true;
    if (error instanceof ApiError) {
      if (error.status === 401 || error.status === 403) {
        clearAuthSession();
        return {
          ok: false,
          source: 'api',
          session: null,
          error: error.message,
          status: error.status,
        };
      }
      return {
        ok: false,
        source: isUnavailableError(error) ? 'unavailable' : 'api',
        session: getAuthSession(),
        error: error.message,
        status: error.status,
      };
    }
    return {
      ok: false,
      source: 'unavailable',
      session: getAuthSession(),
      error: 'Unable to reach the authentication server.',
    };
  }
}
