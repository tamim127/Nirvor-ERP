'use client';

import Link from 'next/link';
import { type ReactNode, useEffect, useState } from 'react';
import { NirvorLogoMark } from '../home/icons';
import {
  DEFAULT_DEMO_SESSION,
  getAuthSession,
  getCachedAuthSession,
  type NirvorUserSession,
} from '../lib/auth-session';
import { type AppLocale, applyLocale, getInitialLocale, readStoredLocale } from '../lib/i18n';
import './ess.css';

export type EssTab = 'home' | 'leave' | 'attendance' | 'payslips' | 'expenses' | 'profile';

const ESS_TABS: {
  id: EssTab;
  label: string;
  labelBn: string;
  shortLabel: string;
  shortLabelBn: string;
}[] = [
  { id: 'home', label: 'ESS Home', labelBn: 'হোম', shortLabel: 'Home', shortLabelBn: 'হোম' },
  { id: 'leave', label: 'My Leave', labelBn: 'আমার ছুটি', shortLabel: 'Leave', shortLabelBn: 'ছুটি' },
  {
    id: 'attendance',
    label: 'My Attendance',
    labelBn: 'উপস্থিতি',
    shortLabel: 'Attend',
    shortLabelBn: 'হাজিরা',
  },
  {
    id: 'payslips',
    label: 'My Payslips',
    labelBn: 'পে-স্লিপ',
    shortLabel: 'Payslip',
    shortLabelBn: 'বেতন',
  },
  {
    id: 'expenses',
    label: 'My Expenses',
    labelBn: 'আমার খরচ',
    shortLabel: 'Expense',
    shortLabelBn: 'খরচ',
  },
  {
    id: 'profile',
    label: 'My Profile',
    labelBn: 'প্রোফাইল',
    shortLabel: 'Profile',
    shortLabelBn: 'প্রোফাইল',
  },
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
  const [session, setSession] = useState<NirvorUserSession>(
    () => getCachedAuthSession() ?? DEFAULT_DEMO_SESSION,
  );
  const [locale, setLocale] = useState<AppLocale>(() => getInitialLocale());

  useEffect(() => {
    const stored = getAuthSession();
    if (stored) {
      setSession(stored);
    }
    setLocale(readStoredLocale());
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

  return (
    <div className="ess-root">
      <header className="ess-topbar">
        <Link href="/ess" className="ess-brand">
          <NirvorLogoMark width={30} height={30} />
          <span>{locale === 'bn' ? 'নির্ভর ESS' : 'Nirvor ESS'}</span>
        </Link>

        <nav className="ess-top-links" aria-label="Portal switch">
          <button
            type="button"
            className="ess-top-link"
            onClick={toggleLocale}
            style={{ background: 'transparent', border: '1px solid #d5e4dd', cursor: 'pointer' }}
          >
            {locale === 'en' ? 'বাংলা' : 'EN'}
          </button>
          <Link href="/erp" className="ess-top-link">
            {locale === 'bn' ? 'ERP ওয়ার্কস্পেস' : 'ERP Workspace'}
          </Link>
          <Link href="/" className="ess-top-link">
            {locale === 'bn' ? 'হোম' : 'Home'}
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
              <span>{locale === 'bn' ? tab.labelBn : tab.label}</span>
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
            <span>{locale === 'bn' ? tab.shortLabelBn : tab.shortLabel}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
