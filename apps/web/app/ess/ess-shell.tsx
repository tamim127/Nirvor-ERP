'use client';

import Link from 'next/link';
import { type ReactNode, useEffect, useState } from 'react';
import { NirvorLogoMark } from '../home/icons';
import { DEFAULT_DEMO_SESSION, getAuthSession, type NirvorUserSession } from '../lib/auth-session';
import './ess.css';

export type EssTab = 'home' | 'leave' | 'attendance' | 'payslips' | 'expenses' | 'profile';

const ESS_TABS: { id: EssTab; label: string; shortLabel: string }[] = [
  { id: 'home', label: 'ESS Home', shortLabel: 'Home' },
  { id: 'leave', label: 'My Leave', shortLabel: 'Leave' },
  { id: 'attendance', label: 'My Attendance', shortLabel: 'Attend' },
  { id: 'payslips', label: 'My Payslips', shortLabel: 'Payslip' },
  { id: 'expenses', label: 'My Expenses', shortLabel: 'Expense' },
  { id: 'profile', label: 'My Profile', shortLabel: 'Profile' },
];

export function EssShell({
  activeTab,
  onSelectTab,
  children,
}: {
  activeTab: EssTab;
  onSelectTab: (tab: EssTab) => void;
  children: (session: NirvorUserSession) => ReactNode;
}) {
  const [session, setSession] = useState<NirvorUserSession>(DEFAULT_DEMO_SESSION);

  useEffect(() => {
    const stored = getAuthSession();
    if (stored) {
      setSession(stored);
    }
  }, []);

  return (
    <div className="ess-root">
      <header className="ess-topbar">
        <Link href="/ess" className="ess-brand">
          <NirvorLogoMark width={30} height={30} />
          <span>Nirvor ESS</span>
        </Link>

        <nav className="ess-top-links" aria-label="Portal switch">
          <Link href="/erp" className="ess-top-link">
            ERP Workspace
          </Link>
          <Link href="/" className="ess-top-link">
            Home
          </Link>
        </nav>
      </header>

      <div className="ess-layout">
        <aside className="ess-sidebar" aria-label="ESS navigation">
          {ESS_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`ess-nav-btn ${activeTab === tab.id ? 'is-active' : ''}`}
              onClick={() => onSelectTab(tab.id)}
              aria-current={activeTab === tab.id ? 'page' : undefined}
            >
              <span>{tab.label}</span>
            </button>
          ))}
        </aside>

        <main className="ess-main">{children(session)}</main>
      </div>

      <nav className="ess-bottom-nav" aria-label="Mobile ESS navigation">
        {ESS_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`ess-bottom-btn ${activeTab === tab.id ? 'is-active' : ''}`}
            onClick={() => onSelectTab(tab.id)}
          >
            <span>{tab.shortLabel}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
