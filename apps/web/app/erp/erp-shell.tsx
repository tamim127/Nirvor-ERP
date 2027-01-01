'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import './erp.css';

interface ErpShellProps {
  children: ReactNode;
  searchPlaceholder?: string;
  onSearchChange?: (value: string) => void;
}

interface NavItem {
  label: string;
  href: string;
  icon:
    | 'dashboard'
    | 'sales'
    | 'pos'
    | 'inventory'
    | 'purchase'
    | 'accounting'
    | 'hr'
    | 'reports'
    | 'settings';
  matchPaths?: string[];
  children?: { label: string; href: string }[];
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/erp', icon: 'dashboard', matchPaths: ['/erp'] },
  {
    label: 'Sales & CRM',
    href: '/erp/sales',
    icon: 'sales',
    matchPaths: ['/erp/sales', '/erp/crm'],
    children: [
      { label: 'CRM Dashboard', href: '/erp/crm' },
      { label: 'Sales Orders', href: '/erp/sales' },
    ],
  },
  { label: 'Point of Sale', href: '/erp/pos', icon: 'pos', matchPaths: ['/erp/pos'] },
  {
    label: 'Inventory',
    href: '/erp/inventory',
    icon: 'inventory',
    matchPaths: ['/erp/inventory'],
  },
  { label: 'Purchase', href: '/erp/sales', icon: 'purchase' },
  { label: 'Accounting', href: '/erp', icon: 'accounting' },
  { label: 'HR & Payroll', href: '/erp', icon: 'hr' },
  { label: 'Reports & Analytics', href: '/erp', icon: 'reports' },
  { label: 'Settings', href: '/erp', icon: 'settings' },
];

const BOTTOM_TABS: { label: string; href: string; icon: NavItem['icon'] }[] = [
  { label: 'Dashboard', href: '/erp', icon: 'dashboard' },
  { label: 'Sales', href: '/erp/sales', icon: 'sales' },
  { label: 'CRM', href: '/erp/crm', icon: 'hr' },
  { label: 'POS', href: '/erp/pos', icon: 'pos' },
  { label: 'Inventory', href: '/erp/inventory', icon: 'inventory' },
];

const NOTIFICATIONS = [
  {
    id: 'n1',
    title: 'New sales order SO-2026-0148',
    time: '10:24 AM • Rupayan Group (BDT 9,00,000)',
  },
  {
    id: 'n2',
    title: 'Low stock alert: Monitor 24" FHD',
    time: '09:40 AM • Chattogram Branch (9 pcs left)',
  },
  { id: 'n3', title: 'Approval pending: PR-2026-1184', time: 'Yesterday • BDT 3,50,000' },
];

function NavIcon({ name }: { name: NavItem['icon'] }) {
  switch (name) {
    case 'dashboard':
      return (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case 'sales':
      return (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case 'pos':
      return (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <rect x="2" y="4" width="20" height="14" rx="2" />
          <path d="M6 20h12" />
          <path d="M8 10h8" />
        </svg>
      );
    case 'inventory':
      return (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
          <path d="M3.27 6.96 12 12.01l8.73-5.05" />
          <path d="M12 22.08V12" />
        </svg>
      );
    case 'purchase':
      return (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <circle cx="9" cy="21" r="1" />
          <circle cx="20" cy="21" r="1" />
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
        </svg>
      );
    case 'accounting':
      return (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <ellipse cx="12" cy="5" rx="9" ry="3" />
          <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
          <path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3" />
        </svg>
      );
    case 'hr':
      return (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        </svg>
      );
    case 'reports':
      return (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M3 3v18h18" />
          <path d="M18 17V9" />
          <path d="M13 17V5" />
          <path d="M8 17v-3" />
        </svg>
      );
    case 'settings':
      return (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.79 1 1.51 1H21a2 2 0 0 1 0 4h-.09c-.72 0-1.25.4-1.51 1z" />
        </svg>
      );
  }
}

export function ErpShell({
  children,
  searchPlaceholder = 'Search anything... (e.g., invoice, product, employee)',
  onSearchChange,
}: ErpShellProps) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSearch = (val: string) => {
    setSearchValue(val);
    onSearchChange?.(val);
  };

  return (
    <div className="erp-root">
      <div className="erp-layout">
        {drawerOpen ? (
          <button
            type="button"
            aria-label="Close navigation menu"
            className="erp-sidebar-backdrop-open"
            onClick={() => setDrawerOpen(false)}
          />
        ) : null}

        <aside
          className={`erp-sidebar ${drawerOpen ? 'erp-sidebar-open' : ''}`}
          aria-label="ERP Navigation"
        >
          <div className="erp-brand-row">
            <Link href="/erp" className="erp-brand-link" onClick={() => setDrawerOpen(false)}>
              <span className="erp-brand-icon">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  aria-hidden="true"
                >
                  <path d="M4 18V6l8 6 8-6v12" />
                </svg>
              </span>
              <span>Nirvor ERP</span>
            </Link>
            <button
              type="button"
              className="erp-mobile-close"
              aria-label="Close sidebar"
              onClick={() => setDrawerOpen(false)}
            >
              ✕
            </button>
          </div>

          <button type="button" className="erp-org-card" aria-label="Switch organization branch">
            <span className="erp-org-badge">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M3 21h18" />
                <path d="M5 21V7l8-4v18" />
                <path d="M19 21V11l-6-4" />
              </svg>
            </span>
            <span className="erp-org-meta">
              <span className="erp-org-name">ABC Trading Ltd.</span>
              <span className="erp-org-sub">Head Office, Dhaka</span>
            </span>
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>

          <nav className="erp-nav">
            {NAV_ITEMS.map((item) => {
              const isActive = item.matchPaths?.includes(pathname) ?? false;
              if (item.children) {
                return (
                  <div key={item.label} className="erp-nav-group">
                    <Link
                      href={item.href}
                      className={`erp-nav-link ${isActive ? 'erp-nav-link-active' : ''}`}
                      onClick={() => setDrawerOpen(false)}
                    >
                      <NavIcon name={item.icon} />
                      <span className="erp-nav-label">{item.label}</span>
                    </Link>
                    <div className="erp-nav-sublist">
                      {item.children.map((sub) => {
                        const subActive = pathname === sub.href;
                        return (
                          <Link
                            key={sub.href}
                            href={sub.href}
                            className={`erp-nav-sublink ${subActive ? 'erp-nav-sublink-active' : ''}`}
                            onClick={() => setDrawerOpen(false)}
                          >
                            <span>{sub.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                );
              }

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`erp-nav-link ${isActive ? 'erp-nav-link-active' : ''}`}
                  onClick={() => setDrawerOpen(false)}
                >
                  <NavIcon name={item.icon} />
                  <span className="erp-nav-label">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="erp-plan-card">
            <div className="erp-plan-head">
              <span className="erp-plan-crown">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M5 16 3 6l5.5 4L12 4l3.5 6L21 6l-2 10H5zm0 2h14v2H5v-2z" />
                </svg>
              </span>
              <span>Professional Plan</span>
            </div>
            <div className="erp-plan-usage">12 of 50 users used</div>
            <div className="erp-plan-bar" aria-hidden="true">
              <div className="erp-plan-fill" />
            </div>
            <Link href="/erp" className="erp-plan-btn">
              Manage Plan →
            </Link>
          </div>
        </aside>

        <div className="erp-main-wrap">
          <header className="erp-topbar">
            <div className="erp-topbar-left">
              <button
                type="button"
                className="erp-menu-trigger"
                aria-label="Open navigation menu"
                onClick={() => setDrawerOpen((prev) => !prev)}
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
              <div className="erp-search-box">
                <span className="erp-search-icon">
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3" />
                  </svg>
                </span>
                <input
                  ref={searchInputRef}
                  type="search"
                  className="erp-search-input"
                  value={searchValue}
                  onChange={(e) => handleSearch(e.target.value)}
                  placeholder={searchPlaceholder}
                  aria-label="Global ERP search"
                />
                <span className="erp-kbd">Ctrl K</span>
              </div>
            </div>

            <div className="erp-topbar-right">
              <button
                type="button"
                className="erp-icon-btn"
                aria-label="Notifications"
                onClick={() => setNotifOpen((prev) => !prev)}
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
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
                <span className="erp-notif-dot" aria-hidden="true" />
              </button>

              <Link href="/erp" className="erp-icon-btn" aria-label="Help and documentation">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                  <path d="M12 17h.01" />
                </svg>
              </Link>

              <button
                type="button"
                className="erp-profile-chip"
                aria-label="User profile Ahmed Rahman"
              >
                <span className="erp-avatar">AR</span>
                <span className="erp-profile-text">
                  <span className="erp-profile-name">Ahmed Rahman</span>
                  <span className="erp-profile-role">System Admin</span>
                </span>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>

              {notifOpen ? (
                <section className="erp-notif-popover" aria-label="Recent notifications">
                  <div className="erp-notif-title">
                    <span>Notifications (3)</span>
                    <button
                      type="button"
                      className="erp-row-trigger"
                      onClick={() => setNotifOpen(false)}
                    >
                      Close
                    </button>
                  </div>
                  {NOTIFICATIONS.map((item) => (
                    <div key={item.id} className="erp-notif-item">
                      <strong>{item.title}</strong>
                      <span>{item.time}</span>
                    </div>
                  ))}
                </section>
              ) : null}
            </div>
          </header>

          <main className="erp-content">{children}</main>
        </div>
      </div>

      <nav className="erp-bottom-nav" aria-label="Mobile quick navigation">
        {BOTTOM_TABS.map((tab) => {
          const active = pathname === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`erp-bottom-link ${active ? 'erp-bottom-link-active' : ''}`}
            >
              <NavIcon name={tab.icon} />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
