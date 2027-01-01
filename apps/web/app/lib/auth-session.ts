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

export function getAuthSession(): NirvorUserSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<NirvorUserSession>;
    if (!parsed.email || !parsed.fullName) return null;
    return {
      ...DEFAULT_DEMO_SESSION,
      ...parsed,
    };
  } catch {
    return null;
  }
}

export function saveAuthSession(session: Partial<NirvorUserSession>): NirvorUserSession {
  const existing = getAuthSession() ?? DEFAULT_DEMO_SESSION;
  const next: NirvorUserSession = {
    ...existing,
    ...session,
    signedInAt: new Date().toISOString(),
  };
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
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    /* Storage may be unavailable. */
  }
}
