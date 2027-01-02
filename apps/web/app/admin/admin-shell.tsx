'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import {
  clearAuthSession,
  getAuthSession,
  getCachedAuthSession,
  isSessionClientReady,
  markSessionClientReady,
  type NirvorUserSession,
} from '../lib/auth-session';
import {
  ADMIN_NAV_BN,
  type AppLocale,
  applyLocale,
  getInitialLocale,
  readStoredLocale,
  tNav,
} from '../lib/i18n';
import './admin.css';

interface AdminShellProps {
  children: ReactNode;
  searchPlaceholder?: string;
  onSearchChange?: (value: string) => void;
}

const ADMIN_NAV = [
  { label: 'Platform Overview', href: '/admin', match: '/admin' },
  { label: 'Tenants', href: '/admin/tenants', match: '/admin/tenants' },
  { label: 'Tenant Lifecycle & Features', href: '/admin/lifecycle', match: '/admin/lifecycle' },
  { label: 'Modules & Usage', href: '/admin/modules', match: '/admin/modules' },
  { label: 'Plans, Billing & Features', href: '/admin/billing', match: '/admin/billing' },
  { label: 'Users, Roles & Health', href: '/admin/users', match: '/admin/users' },
];

const QUICK_JUMPS = [
  {
    label: 'Platform Overview',
    labelBn: 'প্ল্যাটফর্ম ওভারভিউ',
    tag: 'Admin',
    tagBn: 'অ্যাডমিন',
    href: '/admin',
  },
  {
    label: 'Tenant Administration',
    labelBn: 'টেন্যান্ট অ্যাডমিনিস্ট্রেশন',
    tag: 'Admin',
    tagBn: 'অ্যাডমিন',
    href: '/admin/tenants',
  },
  {
    label: 'Tenant Lifecycle & Features',
    labelBn: 'টেন্যান্ট লাইফসাইকেল ও ফিচার',
    tag: 'Admin',
    tagBn: 'অ্যাডমিন',
    href: '/admin/lifecycle',
  },
  {
    label: 'Module Catalog & Usage Metering',
    labelBn: 'মডিউল ক্যাটালগ ও ইউজেজ মিটারিং',
    tag: 'Admin',
    tagBn: 'অ্যাডমিন',
    href: '/admin/modules',
  },
  {
    label: 'Plan Catalog, Entitlements & Billing',
    labelBn: 'প্ল্যান ক্যাটালগ, এনটাইটেলমেন্ট ও বিলিং',
    tag: 'Admin',
    tagBn: 'অ্যাডমিন',
    href: '/admin/billing',
  },
  {
    label: 'Platform Users, Roles & Incidents',
    labelBn: 'প্ল্যাটফর্ম ইউজার, রোল ও ইনসিডেন্ট',
    tag: 'Admin',
    tagBn: 'অ্যাডমিন',
    href: '/admin/users',
  },
  {
    label: 'Tenant ERP Workspace',
    labelBn: 'টেন্যান্ট ERP ওয়ার্কস্পেস',
    tag: 'ERP',
    tagBn: 'ERP',
    href: '/erp',
  },
  {
    label: 'Organization Settings',
    labelBn: 'অর্গানাইজেশন সেটিংস',
    tag: 'Org',
    tagBn: 'প্রতিষ্ঠান',
    href: '/erp/organization/settings',
  },
];

export function AdminShell({ children, searchPlaceholder, onSearchChange }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [hydrated, setHydrated] = useState<boolean>(() => isSessionClientReady());
  const [session, setSession] = useState<NirvorUserSession | null>(() => getCachedAuthSession());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [locale, setLocale] = useState<AppLocale>(() => getInitialLocale());
  const bn = locale === 'bn';
  const searchRef = useRef<HTMLInputElement>(null);
  const resolvedPlaceholder =
    searchPlaceholder ??
    (bn
      ? 'টেন্যান্ট, ইউজার, সাবস্ক্রিপশন, মডিউল খুঁজুন...'
      : 'Search tenants, users, subscriptions, modules...');

  useEffect(() => {
    markSessionClientReady();
    setSession(getAuthSession());
    setLocale(readStoredLocale());
    setHydrated(true);
    const onLocale = (e: Event) => {
      const next = (e as CustomEvent<AppLocale>).detail;
      if (next === 'en' || next === 'bn') setLocale(next);
    };
    window.addEventListener('nirvor:localechange', onLocale);
    return () => window.removeEventListener('nirvor:localechange', onLocale);
  }, []);

  const toggleLocale = () => {
    const next: AppLocale = locale === 'en' ? 'bn' : 'en';
    setLocale(next);
    applyLocale(next);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchRef.current?.focus();
        setSearchOpen(true);
      } else if (event.key === 'Escape') {
        setSearchOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const quickResults = useMemo(() => {
    const q = searchValue.trim().toLowerCase();
    if (!q) return QUICK_JUMPS;
    return QUICK_JUMPS.filter(
      (j) =>
        j.label.toLowerCase().includes(q) ||
        j.labelBn.toLowerCase().includes(q) ||
        j.tag.toLowerCase().includes(q) ||
        j.tagBn.toLowerCase().includes(q),
    );
  }, [searchValue]);

  if (!hydrated) {
    return (
      <div className="adm-root">
        <div className="adm-auth-gate">
          <div className="adm-auth-card">
            <h1 className="adm-page-title">
              {bn ? 'সুপার অ্যাডমিন লোড হচ্ছে…' : 'Loading Super Admin…'}
            </h1>
            <p className="adm-page-sub">
              {bn
                ? 'প্ল্যাটফর্ম অপারেটর সেশন যাচাই করা হচ্ছে।'
                : 'Verifying platform operator session.'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="adm-root">
        <div className="adm-auth-gate">
          <section
            className="adm-auth-card"
            aria-label={bn ? 'সুপার অ্যাডমিন সাইন ইন প্রয়োজন' : 'Super Admin sign in required'}
          >
            <h1 className="adm-page-title">
              {bn ? 'প্ল্যাটফর্ম অ্যাডমিন অ্যাক্সেস' : 'Platform Admin Access'}
            </h1>
            <p className="adm-page-sub">
              {bn
                ? 'চালিয়ে যেতে আপনার অনুমোদিত নির্ভর প্ল্যাটফর্ম অপারেটর অ্যাকাউন্ট দিয়ে সাইন ইন করুন।'
                : 'Sign in with your authorized Nirvor Platform operator account to continue.'}
            </p>
            <Link href="/sign-in" className="adm-btn adm-btn-primary adm-btn-full">
              {bn ? 'প্ল্যাটফর্মে সাইন ইন করুন' : 'Sign In to Platform'}
            </Link>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="adm-root">
      <div className="adm-layout">
        {drawerOpen ? (
          <button
            type="button"
            aria-label={bn ? 'অ্যাডমিন মেনু বন্ধ করুন' : 'Close admin menu'}
            className="adm-sidebar-backdrop-open"
            onClick={() => setDrawerOpen(false)}
          />
        ) : null}

        <aside
          className={`adm-sidebar ${drawerOpen ? 'adm-sidebar-open' : ''}`}
          aria-label={bn ? 'সুপার অ্যাডমিন নেভিগেশন' : 'Super Admin Navigation'}
        >
          <div className="adm-brand-row">
            <Link href="/admin" className="adm-brand-link" onClick={() => setDrawerOpen(false)}>
              <img
                src="/brand/logo-white.svg"
                alt="Nirvor ERP"
                width={148}
                height={31}
                style={{ height: '30px', width: 'auto', display: 'block' }}
              />
            </Link>
            <button
              type="button"
              className="adm-mobile-close"
              aria-label={bn ? 'সাইডবার বন্ধ করুন' : 'Close sidebar'}
              onClick={() => setDrawerOpen(false)}
            >
              ✕
            </button>
          </div>

          <div className="adm-platform-badge">
            <div>
              <div style={{ fontSize: '13px', fontWeight: 700 }}>
                {bn ? 'প্ল্যাটফর্ম (সুপার অ্যাডমিন)' : 'Platform (Super Admin)'}
              </div>
              <div style={{ fontSize: '11px', color: '#8ab8a8' }}>
                {bn ? 'SaaS অ্যাডমিনিস্ট্রেশন' : 'SaaS Administration'}
              </div>
            </div>
          </div>

          <nav className="adm-nav">
            {ADMIN_NAV.map((item) => {
              const active = item.match === pathname;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`adm-nav-link ${active ? 'adm-nav-link-active' : ''}`}
                  onClick={() => setDrawerOpen(false)}
                >
                  <span>{tNav(item.label, locale, ADMIN_NAV_BN)}</span>
                </Link>
              );
            })}
          </nav>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '12px' }}>
            <Link href="/erp" className="adm-btn adm-btn-sm adm-btn-full">
              {bn ? 'টেন্যান্ট ERP খুলুন →' : 'Open Tenant ERP →'}
            </Link>
            <Link href="/" className="adm-btn adm-btn-sm adm-btn-full">
              {bn ? '← মার্কেটিং হোম' : '← Marketing Home'}
            </Link>
          </div>
        </aside>

        <div className="adm-main-wrap">
          <header className="adm-topbar">
            <div className="adm-topbar-left">
              <button
                type="button"
                className="adm-menu-trigger"
                aria-label={bn ? 'নেভিগেশন মেনু খুলুন' : 'Open navigation menu'}
                onClick={() => setDrawerOpen((p) => !p)}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>

              <div className="adm-search-box">
                <span className="adm-search-icon" aria-hidden="true">
                  ⌕
                </span>
                <input
                  ref={searchRef}
                  type="search"
                  className="adm-search-input"
                  value={searchValue}
                  onFocus={() => setSearchOpen(true)}
                  onChange={(e) => {
                    setSearchValue(e.target.value);
                    setSearchOpen(true);
                    onSearchChange?.(e.target.value);
                  }}
                  placeholder={resolvedPlaceholder}
                  aria-label={bn ? 'প্ল্যাটফর্ম অ্যাডমিন খুঁজুন' : 'Search platform admin'}
                />
                <span className="adm-kbd">Ctrl K</span>

                {searchOpen ? (
                  <section
                    className="adm-search-dropdown"
                    aria-label={bn ? 'দ্রুত জাম্প' : 'Quick jump'}
                  >
                    {quickResults.map((res) => (
                      <Link
                        key={res.href}
                        href={res.href}
                        className="adm-search-result"
                        onClick={() => setSearchOpen(false)}
                      >
                        <span>{bn ? res.labelBn : res.label}</span>
                        <span className="adm-badge adm-badge-neutral">
                          {bn ? res.tagBn : res.tag}
                        </span>
                      </Link>
                    ))}
                  </section>
                ) : null}
              </div>
            </div>

            <div className="adm-topbar-right">
              <button
                type="button"
                className="adm-btn adm-btn-sm"
                onClick={toggleLocale}
                aria-label={
                  locale === 'en' ? 'Switch language to Bangla' : 'Switch language to English'
                }
              >
                {locale === 'en' ? 'বাংলা' : 'EN'}
              </button>
              <button
                type="button"
                className="adm-profile-chip"
                onClick={() => setProfileOpen((p) => !p)}
                aria-label={bn ? 'প্ল্যাটফর্ম অপারেটর অ্যাকাউন্ট' : 'Platform operator account'}
              >
                <span className="adm-avatar">AR</span>
                <span
                  className="adm-profile-text"
                  style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}
                >
                  <strong style={{ fontSize: '13px' }}>{session.fullName}</strong>
                  <span style={{ fontSize: '11px', color: '#5b706b' }}>
                    {bn ? 'সুপার অ্যাডমিন' : 'Super Admin'}
                  </span>
                </span>
              </button>

              {profileOpen ? (
                <section className="adm-popover" aria-label={bn ? 'অ্যাকাউন্ট মেনু' : 'Account menu'}>
                  <div className="adm-list-title">{session.fullName}</div>
                  <div className="adm-list-sub" style={{ marginBottom: '10px' }}>
                    {session.email}
                  </div>
                  <button
                    type="button"
                    className="adm-btn adm-btn-sm adm-btn-full"
                    onClick={() => {
                      clearAuthSession();
                      setSession(null);
                      router.push('/sign-in');
                    }}
                  >
                    {bn ? 'সাইন আউট' : 'Sign Out'}
                  </button>
                </section>
              ) : null}
            </div>
          </header>

          <main className="adm-content">{children}</main>
        </div>
      </div>

      <nav
        className="adm-bottom-nav"
        aria-label={bn ? 'মোবাইল অ্যাডমিন নেভিগেশন' : 'Mobile admin navigation'}
      >
        <Link
          href="/admin"
          className={`adm-bottom-link ${pathname === '/admin' ? 'adm-bottom-link-active' : ''}`}
        >
          <span>{bn ? 'ওভারভিউ' : 'Overview'}</span>
        </Link>
        <Link
          href="/admin/tenants"
          className={`adm-bottom-link ${pathname === '/admin/tenants' ? 'adm-bottom-link-active' : ''}`}
        >
          <span>{bn ? 'টেন্যান্ট' : 'Tenants'}</span>
        </Link>
        <Link href="/erp" className="adm-bottom-link">
          <span>{bn ? 'ERP অ্যাপ' : 'ERP App'}</span>
        </Link>
        <Link href="/" className="adm-bottom-link">
          <span>{bn ? 'হোম' : 'Home'}</span>
        </Link>
      </nav>
    </div>
  );
}
