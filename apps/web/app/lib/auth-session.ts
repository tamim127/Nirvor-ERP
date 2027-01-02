'use client';

export interface NirvorUserSession {
  fullName: string;
  email: string;
  role: string;
  organizationName: string;
  branchName: string;
  planName: string;
  selectedModules: string[];
  signedInAt: string;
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
}
