'use client';

import Link from 'next/link';
import { type FormEvent, useEffect, useState } from 'react';
import { ApiError, apiCreateJournalEntry } from '../../lib/api-client';
import { getCachedAuthSession } from '../../lib/auth-session';
import {
  type AppLocale,
  formatMoneyLocale,
  getInitialLocale,
  readStoredLocale,
  toBnDigits,
} from '../../lib/i18n';
import { ErpShell } from '../erp-shell';
import '../erp.css';
import '../erp-modules.css';

interface JournalEntry {
  date: string;
  voucherNo: string;
  particulars: string;
  account: string;
  debit: string;
  credit: string;
  status: 'Posted' | 'Draft';
}

const INITIAL_JOURNALS: JournalEntry[] = [
  {
    date: 'Nov 30, 2026',
    voucherNo: 'JV-2026-0584',
    particulars: 'Office Rent – Nov 2026',
    account: 'Rent Expense',
    debit: '1,20,000',
    credit: '—',
    status: 'Posted',
  },
  {
    date: 'Nov 29, 2026',
    voucherNo: 'RV-2026-0218',
    particulars: 'Payment Received – Rupayan Group',
    account: 'Accounts Receivable',
    debit: '—',
    credit: '9,00,000',
    status: 'Posted',
  },
  {
    date: 'Nov 28, 2026',
    voucherNo: 'PV-2026-0146',
    particulars: 'Supplier Payment – TechZone BD',
    account: 'Accounts Payable',
    debit: '4,80,000',
    credit: '—',
    status: 'Posted',
  },
  {
    date: 'Nov 27, 2026',
    voucherNo: 'JV-2026-0583',
    particulars: 'Utilities (Electricity & Internet)',
    account: 'Utility Expense',
    debit: '68,000',
    credit: '—',
    status: 'Posted',
  },
  {
    date: 'Nov 25, 2026',
    voucherNo: 'RV-2026-0217',
    particulars: 'Payment Received – Delta Pharma',
    account: 'Accounts Receivable',
    debit: '—',
    credit: '5,40,000',
    status: 'Posted',
  },
];

const BANK_BALANCES = [
  { name: 'Cash in Hand', amount: 'BDT 12,50,000' },
  { name: 'Dutch-Bangla Bank (A/C-1023)', amount: 'BDT 68,20,000' },
  { name: 'BRAC Bank (A/C-5501)', amount: 'BDT 48,10,000' },
  { name: 'Islami Bank (A/C-7789)', amount: 'BDT 14,00,000' },
];

const MONTHLY_PL = [
  { month: 'Jul', monthBn: 'জুলাই', rev: 52, exp: 32 },
  { month: 'Aug', monthBn: 'আগস্ট', rev: 65, exp: 38 },
  { month: 'Sep', monthBn: 'সেপ্টে', rev: 70, exp: 44 },
  { month: 'Oct', monthBn: 'অক্টো', rev: 78, exp: 50 },
  { month: 'Nov', monthBn: 'নভে', rev: 92, exp: 60 },
];

const JOURNAL_STATUS_BN: Record<JournalEntry['status'], string> = {
  Posted: 'পোস্টকৃত',
  Draft: 'খসড়া',
};

const BANK_NAME_BN: Record<string, string> = {
  'Cash in Hand': 'নগদ তহবিল',
  'Dutch-Bangla Bank (A/C-1023)': 'ডাচ-বাংলা ব্যাংক (A/C-১০২৩)',
  'BRAC Bank (A/C-5501)': 'ব্র্যাক ব্যাংক (A/C-৫৫০১)',
  'Islami Bank (A/C-7789)': 'ইসলামী ব্যাংক (A/C-৭৭৮৯)',
};

const QUICK_ACTIONS = [
  { en: 'Receive Payment', bn: 'পেমেন্ট গ্রহণ' },
  { en: 'Make Payment', bn: 'পেমেন্ট প্রদান' },
  { en: 'Create Invoice', bn: 'ইনভয়েস তৈরি' },
  { en: 'Record Expense', bn: 'খরচ লিপিবদ্ধ' },
  { en: 'Journal Entry', bn: 'জার্নাল এন্ট্রি' },
  { en: 'Financial Reports', bn: 'আর্থিক রিপোর্ট' },
];

export default function FinancePage() {
  const [locale, setLocale] = useState<AppLocale>(() => getInitialLocale());
  const [fiscalYear, setFiscalYear] = useState('Jul 1, 2026 – Jun 30, 2027');
  const [period, setPeriod] = useState('Nov 1, 2026 – Nov 30, 2026');
  const [journals, setJournals] = useState<JournalEntry[]>(INITIAL_JOURNALS);
  const [showModal, setShowModal] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<{
    mode: 'live' | 'preview';
    message: string;
  } | null>(null);

  const [particulars, setParticulars] = useState('Warehouse Maintenance – Nov 2026');
  const [account, setAccount] = useState('Operating Expense');
  const [entryType, setEntryType] = useState<'debit' | 'credit'>('debit');
  const [amount, setAmount] = useState('45,000');

  useEffect(() => {
    setLocale(readStoredLocale());
    const onLocale = (e: Event) => {
      const next = (e as CustomEvent<AppLocale>).detail;
      if (next === 'en' || next === 'bn') setLocale(next);
    };
    window.addEventListener('nirvor:localechange', onLocale);
    return () => window.removeEventListener('nirvor:localechange', onLocale);
  }, []);

  const isBn = locale === 'bn';
  const fmtMoney = (v: string) => formatMoneyLocale(v, locale);
  const fmtNum = (v: string | number) => (isBn ? toBnDigits(v) : String(v));
  const tJournalStatus = (s: JournalEntry['status']) => (isBn ? JOURNAL_STATUS_BN[s] : s);
  const tBank = (name: string) => (isBn ? (BANK_NAME_BN[name] ?? name) : name);

  const handleAddJournal = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextNo = 585 + journals.length - INITIAL_JOURNALS.length;
    const previewVoucher = `JV-2026-0${nextNo}`;
    const entry: JournalEntry = {
      date: 'Dec 01, 2026',
      voucherNo: previewVoucher,
      particulars,
      account,
      debit: entryType === 'debit' ? amount : '—',
      credit: entryType === 'credit' ? amount : '—',
      status: 'Posted',
    };
    setJournals((prev) => [entry, ...prev]);
    setShowModal(false);
    setIsSyncing(true);

    const parsedAmount = Number(amount.replace(/[^0-9.]/g, '')) || 0;
    const session = getCachedAuthSession();
    const scope = {
      ...(session?.tenantId ? { tenantId: session.tenantId } : {}),
      ...(session?.branchId ? { branchId: session.branchId } : {}),
    };

    try {
      const response = await apiCreateJournalEntry(
        {
          commandId: crypto.randomUUID(),
          particulars: entry.particulars,
          accountName: entry.account,
          entryType,
          amountMinor: Math.round(parsedAmount * 100),
          currency: 'BDT',
        },
        scope,
      );
      const savedVoucher = response.voucherNo || previewVoucher;
      setJournals((prev) =>
        prev.map((j) => (j.voucherNo === previewVoucher ? { ...j, voucherNo: savedVoucher } : j)),
      );
      setSyncStatus({
        mode: 'live',
        message: isBn
          ? `লাইভ API-এর সাথে সিঙ্ক হয়েছে — জার্নাল ভাউচার ${savedVoucher} পোস্ট করা হয়েছে।`
          : `Synced with live API — journal voucher ${savedVoucher} posted.`,
      });
      setToastMsg(
        isBn
          ? `জার্নাল ভাউচার পোস্ট হয়েছে: ${savedVoucher}`
          : `Posted journal voucher ${savedVoucher}`,
      );
    } catch (error) {
      const reason =
        error instanceof ApiError
          ? error.status === 0
            ? isBn
              ? 'API অফলাইন'
              : 'API offline'
            : error.status === 401 || error.status === 403
              ? isBn
                ? 'লগইন করা নেই'
                : 'unauthenticated'
              : error.message
          : isBn
            ? 'API অনুপলব্ধ'
            : 'API unavailable';
      setSyncStatus({
        mode: 'preview',
        message: isBn
          ? `লোকাল প্রিভিউ মোড (${reason}) — ${previewVoucher} শুধুমাত্র লোকালি দেখানো হচ্ছে, সার্ভারে সংরক্ষিত হয়নি।`
          : `Local preview mode (${reason}) — ${previewVoucher} is shown locally and not persisted to the server.`,
      });
      setToastMsg('');
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <ErpShell
      searchPlaceholder={
        isBn
          ? 'যে কোনো কিছু খুঁজুন... (যেমন: ভাউচার, অ্যাকাউন্ট, রিপোর্ট)'
          : 'Search anything... (e.g., voucher, account, report)'
      }
    >
      <nav className="erp-breadcrumb" aria-label={isBn ? 'ব্রেডক্রাম্ব' : 'Breadcrumb'}>
        <Link href="/erp">{isBn ? 'অ্যাকাউন্টিং' : 'Accounting'}</Link>
        <span aria-hidden="true">&gt;</span>
        <span>{isBn ? 'ফাইন্যান্স ড্যাশবোর্ড' : 'Finance Dashboard'}</span>
      </nav>

      <header className="erp-page-head">
        <div>
          <h1 className="erp-page-title">
            {isBn ? 'অ্যাকাউন্টিং ও ফাইন্যান্স' : 'Accounting & Finance'}
          </h1>
          <p className="erp-page-sub">
            {isBn
              ? 'আর্থিক অবস্থান, প্রাপ্য, প্রদেয় এবং ব্যবসার পারফরম্যান্স পর্যবেক্ষণ করুন।'
              : 'Monitor financial position, receivables, payables and business performance.'}
          </p>
        </div>
        <div className="erp-page-actions">
          <select
            className="erp-select"
            value={fiscalYear}
            onChange={(e) => setFiscalYear(e.target.value)}
            aria-label={isBn ? 'অর্থবছর' : 'Fiscal Year'}
          >
            <option value="Jul 1, 2026 – Jun 30, 2027">
              {isBn
                ? 'অর্থবছর: ১ জুলাই, ২০২৬ – ৩০ জুন, ২০২৭'
                : 'Fiscal Year: Jul 1, 2026 – Jun 30, 2027'}
            </option>
            <option value="Jul 1, 2025 – Jun 30, 2026">
              {isBn
                ? 'অর্থবছর: ১ জুলাই, ২০২৫ – ৩০ জুন, ২০২৬'
                : 'Fiscal Year: Jul 1, 2025 – Jun 30, 2026'}
            </option>
          </select>
          <button
            type="button"
            className="erp-btn erp-btn-primary"
            onClick={() => setShowModal(true)}
          >
            {isBn ? '+ নতুন জার্নাল এন্ট্রি' : '+ New Journal Entry'}
          </button>
        </div>
      </header>

      {syncStatus && (
        <div
          className="erp-toast-banner"
          role="status"
          aria-live="polite"
          style={{
            borderColor: syncStatus.mode === 'live' ? '#86efac' : '#fcd34d',
            background: syncStatus.mode === 'live' ? '#f0fdf4' : '#fffbeb',
            color: syncStatus.mode === 'live' ? '#166534' : '#92400e',
          }}
        >
          <span>{syncStatus.message}</span>
          <button
            type="button"
            className="erp-btn erp-btn-sm"
            onClick={() => setSyncStatus(null)}
            aria-label={isBn ? 'সিঙ্ক স্ট্যাটাস বন্ধ করুন' : 'Dismiss sync status'}
          >
            {isBn ? 'বন্ধ করুন' : 'Dismiss'}
          </button>
        </div>
      )}

      {toastMsg && !syncStatus && (
        <div className="erp-toast-banner" role="status">
          <span>{toastMsg}</span>
          <button type="button" className="erp-btn erp-btn-sm" onClick={() => setToastMsg('')}>
            {isBn ? 'বন্ধ করুন' : 'Dismiss'}
          </button>
        </div>
      )}

      {/* 4 KPIs */}
      <section className="erp-kpi-grid-4" aria-label={isBn ? 'আর্থিক KPI সমূহ' : 'Financial KPIs'}>
        <div className="erp-kpi-card">
          <div className="erp-kpi-icon">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <rect x="3" y="6" width="18" height="12" rx="2" />
              <circle cx="16" cy="12" r="1.5" />
            </svg>
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">{isBn ? 'নগদ অবস্থান' : 'Cash Position'}</div>
            <div className="erp-kpi-value">{fmtMoney('BDT 1,42,80,000')}</div>
            <div className="erp-kpi-trend">
              {isBn ? '↑ +১১.৮%' : '↑ +11.8%'}{' '}
              <span>{isBn ? 'গত মাসের তুলনায়' : 'vs. last month'}</span>
            </div>
          </div>
        </div>

        <div className="erp-kpi-card">
          <div className="erp-kpi-icon">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <ellipse cx="12" cy="6.5" rx="7" ry="3" />
              <path d="M5 6.5V17.5C5 19.2 8.1 20.5 12 20.5C15.9 20.5 19 19.2 19 17.5V6.5" />
            </svg>
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">{isBn ? 'প্রাপ্য হিসাব (AR)' : 'Receivables (AR)'}</div>
            <div className="erp-kpi-value">{fmtMoney('BDT 68,40,000')}</div>
            <div className="erp-kpi-trend">{isBn ? '↑ +৬.৪%' : '↑ +6.4%'}</div>
          </div>
        </div>

        <div className="erp-kpi-card">
          <div className="erp-kpi-icon">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="M3 10H21" />
            </svg>
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">{isBn ? 'প্রদেয় হিসাব (AP)' : 'Payables (AP)'}</div>
            <div className="erp-kpi-value">{fmtMoney('BDT 42,10,000')}</div>
            <div className="erp-kpi-trend">{isBn ? '↓ -৮.৭%' : '↓ -8.7%'}</div>
          </div>
        </div>

        <div className="erp-kpi-card">
          <div className="erp-kpi-icon">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M4 17L10 11L14 14L20 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">{isBn ? 'নিট মুনাফা (YTD)' : 'Net Profit (YTD)'}</div>
            <div className="erp-kpi-value">{fmtMoney('BDT 56,90,000')}</div>
            <div className="erp-kpi-trend">{isBn ? '↑ +১৯.২%' : '↑ +19.2%'}</div>
          </div>
        </div>
      </section>

      <div className="erp-mod-grid-main">
        <div className="erp-mod-stack">
          {/* Charts Row */}
          <div className="erp-finance-charts">
            <div className="erp-card">
              <div className="erp-card-head">
                <div>
                  <h2 className="erp-card-title">
                    {isBn ? 'লাভ ও ক্ষতি ওভারভিউ' : 'Profit & Loss Overview'}
                  </h2>
                  <p className="erp-page-sub">
                    {isBn
                      ? 'নির্বাচিত সময়ের জন্য আয়, ব্যয় এবং নিট মুনাফা।'
                      : 'Revenue, expenses and net profit for the selected period.'}
                  </p>
                </div>
              </div>
              <svg viewBox="0 0 340 160" className="erp-chart-svg" aria-hidden="true">
                {MONTHLY_PL.map((bar, idx) => {
                  const x = 28 + idx * 62;
                  return (
                    <g key={bar.month}>
                      <rect
                        x={x}
                        y={130 - bar.rev}
                        width="18"
                        height={bar.rev}
                        rx="4"
                        fill="#066d45"
                      />
                      <rect
                        x={x + 22}
                        y={130 - bar.exp}
                        width="18"
                        height={bar.exp}
                        rx="4"
                        fill="#a7f3d0"
                      />
                      <text x={x + 20} y="148" textAnchor="middle" fontSize="10" fill="#5b706b">
                        {isBn ? bar.monthBn : bar.month}
                      </text>
                    </g>
                  );
                })}
                <path
                  d="M48 92 L110 82 L172 78 L234 74 L296 62"
                  fill="none"
                  stroke="#0da66a"
                  strokeWidth="2.2"
                />
              </svg>
            </div>

            <div className="erp-card">
              <div className="erp-card-head">
                <h2 className="erp-card-title">
                  {isBn ? 'আয় বনাম ব্যয় (YTD)' : 'Income vs. Expense (YTD)'}
                </h2>
              </div>
              <div className="erp-donut-wrap">
                <svg width="112" height="112" viewBox="0 0 44 44" aria-hidden="true">
                  <circle cx="22" cy="22" r="16" fill="none" stroke="#bbf7d0" strokeWidth="6" />
                  <circle
                    cx="22"
                    cy="22"
                    r="16"
                    fill="none"
                    stroke="#066d45"
                    strokeWidth="6"
                    strokeDasharray="62 38"
                    strokeDashoffset="25"
                  />
                  <text
                    x="22"
                    y="21"
                    textAnchor="middle"
                    fontSize="5.2"
                    fontWeight="800"
                    fill="#112420"
                  >
                    {fmtNum('2,18,40,000')}
                  </text>
                  <text x="22" y="26.5" textAnchor="middle" fontSize="3.8" fill="#5b706b">
                    {isBn ? 'আয়' : 'Revenue'}
                  </text>
                </svg>
                <div className="erp-donut-legend">
                  <div className="erp-legend-row">
                    <span>{isBn ? 'মোট আয়' : 'Total Income'}</span>
                    <strong className="erp-tabular">{fmtMoney('BDT 2,18,40,000')}</strong>
                  </div>
                  <div className="erp-legend-row">
                    <span>{isBn ? 'মোট ব্যয়' : 'Total Expense'}</span>
                    <strong className="erp-tabular">{fmtMoney('BDT 1,61,50,000')}</strong>
                  </div>
                  <div className="erp-legend-row">
                    <span>{isBn ? 'নিট মুনাফা (২৬.১%)' : 'Net Profit (26.1%)'}</span>
                    <strong className="erp-tabular">{fmtMoney('BDT 56,90,000')}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Journal Entries */}
          <div className="erp-card">
            <div className="erp-card-head">
              <div>
                <h2 className="erp-card-title">
                  {isBn ? 'সাম্প্রতিক জার্নাল এন্ট্রি' : 'Recent Journal Entries'}
                </h2>
                <p className="erp-page-sub">
                  {isBn
                    ? 'নির্বাচিত সময়ের সর্বশেষ অ্যাকাউন্টিং লেনদেনসমূহ।'
                    : 'Latest accounting transactions for the selected period.'}
                </p>
              </div>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setShowModal(true)}
              >
                {isBn ? '+ এন্ট্রি যোগ করুন' : '+ Add Entry'}
              </button>
            </div>

            <div className="erp-table-wrap">
              <table className="erp-table">
                <thead>
                  <tr>
                    <th scope="col">{isBn ? 'তারিখ' : 'Date'}</th>
                    <th scope="col">{isBn ? 'ভাউচার নং' : 'Voucher No.'}</th>
                    <th scope="col">{isBn ? 'বিবরণ' : 'Particulars'}</th>
                    <th scope="col">{isBn ? 'অ্যাকাউন্ট' : 'Account'}</th>
                    <th scope="col">{isBn ? 'ডেবিট (৳)' : 'Debit (BDT)'}</th>
                    <th scope="col">{isBn ? 'ক্রেডিট (৳)' : 'Credit (BDT)'}</th>
                    <th scope="col">{isBn ? 'স্ট্যাটাস' : 'Status'}</th>
                  </tr>
                </thead>
                <tbody>
                  {journals.map((j) => (
                    <tr key={j.voucherNo}>
                      <td>{j.date}</td>
                      <td>
                        <strong>{j.voucherNo}</strong>
                      </td>
                      <td>{j.particulars}</td>
                      <td>{j.account}</td>
                      <td>{j.debit === '—' ? '—' : fmtNum(j.debit)}</td>
                      <td>{j.credit === '—' ? '—' : fmtNum(j.credit)}</td>
                      <td>
                        <span className="erp-badge erp-badge-success">
                          {tJournalStatus(j.status)}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {journals.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', padding: '24px' }}>
                        {isBn ? 'এখনো কোনো জার্নাল এন্ট্রি পাওয়া যায়নি।' : 'No journal entries found.'}
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>

            <div className="erp-mobile-cards">
              {journals.map((j) => (
                <div key={j.voucherNo} className="erp-list-row">
                  <div>
                    <div className="erp-list-title">
                      {j.voucherNo} • {j.particulars}
                    </div>
                    <div className="erp-list-sub">
                      {j.date} • {j.account}
                    </div>
                  </div>
                  <strong className="erp-tabular">
                    {j.debit !== '—'
                      ? `${isBn ? 'ডে' : 'Dr'} ${fmtNum(j.debit)}`
                      : `${isBn ? 'ক্রে' : 'Cr'} ${fmtNum(j.credit)}`}
                  </strong>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Rail */}
        <aside className="erp-mod-side-stack">
          <div className="erp-card">
            <div className="erp-card-head">
              <h2 className="erp-card-title">{isBn ? 'আর্থিক সময়কাল' : 'Financial Period'}</h2>
            </div>
            <div className="erp-form-grid">
              <label className="erp-form-field">
                <span>{isBn ? 'অর্থবছর' : 'Fiscal Year'}</span>
                <select value={fiscalYear} onChange={(e) => setFiscalYear(e.target.value)}>
                  <option value="Jul 1, 2026 – Jun 30, 2027">
                    {isBn ? '১ জুলাই, ২০২৬ – ৩০ জুন, ২০২৭' : 'Jul 1, 2026 – Jun 30, 2027'}
                  </option>
                  <option value="Jul 1, 2025 – Jun 30, 2026">
                    {isBn ? '১ জুলাই, ২০২৫ – ৩০ জুন, ২০২৬' : 'Jul 1, 2025 – Jun 30, 2026'}
                  </option>
                </select>
              </label>
              <label className="erp-form-field">
                <span>{isBn ? 'সময়কাল' : 'Period'}</span>
                <select value={period} onChange={(e) => setPeriod(e.target.value)}>
                  <option value="Nov 1, 2026 – Nov 30, 2026">
                    {isBn ? '১ নভেম্বর, ২০২৬ – ৩০ নভেম্বর, ২০২৬' : 'Nov 1, 2026 – Nov 30, 2026'}
                  </option>
                  <option value="Oct 1, 2026 – Oct 31, 2026">
                    {isBn ? '১ অক্টোবর, ২০২৬ – ৩১ অক্টোবর, ২০২৬' : 'Oct 1, 2026 – Oct 31, 2026'}
                  </option>
                </select>
              </label>
            </div>
          </div>

          <div className="erp-card">
            <div className="erp-card-head">
              <h2 className="erp-card-title">{isBn ? 'দ্রুত অ্যাকশন' : 'Quick Actions'}</h2>
            </div>
            <div className="erp-quick-actions-grid">
              {QUICK_ACTIONS.map((act) => (
                <button
                  key={act.en}
                  type="button"
                  className="erp-quick-action-btn"
                  onClick={() => setShowModal(true)}
                >
                  {isBn ? act.bn : act.en}
                </button>
              ))}
            </div>
          </div>

          <div className="erp-card">
            <div className="erp-card-head">
              <h2 className="erp-card-title">
                {isBn ? 'নগদ ও ব্যাংক স্থিতি' : 'Cash & Bank Balances'}
              </h2>
            </div>
            <div className="erp-list-stack">
              {BANK_BALANCES.map((bank) => (
                <div key={bank.name} className="erp-list-row">
                  <span className="erp-list-title">{tBank(bank.name)}</span>
                  <strong className="erp-tabular">{fmtMoney(bank.amount)}</strong>
                </div>
              ))}
            </div>
            <div className="erp-bank-total-row">
              <span>{isBn ? 'মোট নগদ ও ব্যাংক' : 'Total Cash & Bank'}</span>
              <span>{fmtMoney('BDT 1,42,80,000')}</span>
            </div>
          </div>
        </aside>
      </div>

      {showModal && (
        <div
          className="erp-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="jv-modal-title"
        >
          <button
            type="button"
            className="erp-modal-scrim"
            aria-label={isBn ? 'মোডাল বন্ধ করুন' : 'Close modal'}
            onClick={() => setShowModal(false)}
          />
          <form className="erp-modal-box" onSubmit={handleAddJournal}>
            <div className="erp-modal-head">
              <h2 id="jv-modal-title">{isBn ? 'নতুন জার্নাল এন্ট্রি' : 'New Journal Entry'}</h2>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setShowModal(false)}
              >
                {isBn ? 'বন্ধ করুন' : 'Close'}
              </button>
            </div>
            <div className="erp-form-grid">
              <label className="erp-form-field">
                <span>{isBn ? 'বিবরণ' : 'Particulars'}</span>
                <input
                  type="text"
                  required
                  value={particulars}
                  onChange={(e) => setParticulars(e.target.value)}
                />
              </label>
              <label className="erp-form-field">
                <span>{isBn ? 'অ্যাকাউন্ট' : 'Account'}</span>
                <input
                  type="text"
                  required
                  value={account}
                  onChange={(e) => setAccount(e.target.value)}
                />
              </label>
              <label className="erp-form-field">
                <span>{isBn ? 'এন্ট্রির ধরন' : 'Entry Type'}</span>
                <select
                  value={entryType}
                  onChange={(e) => setEntryType(e.target.value === 'credit' ? 'credit' : 'debit')}
                >
                  <option value="debit">{isBn ? 'ডেবিট (৳)' : 'Debit (BDT)'}</option>
                  <option value="credit">{isBn ? 'ক্রেডিট (৳)' : 'Credit (BDT)'}</option>
                </select>
              </label>
              <label className="erp-form-field">
                <span>{isBn ? 'পরিমাণ (৳)' : 'Amount (BDT)'}</span>
                <input
                  type="text"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </label>
            </div>
            <div className="erp-page-actions">
              <button type="submit" className="erp-btn erp-btn-primary" disabled={isSyncing}>
                {isSyncing
                  ? isBn
                    ? 'পোস্ট হচ্ছে...'
                    : 'Posting...'
                  : isBn
                    ? 'ভাউচার পোস্ট করুন'
                    : 'Post Voucher'}
              </button>
              <button type="button" className="erp-btn" onClick={() => setShowModal(false)}>
                {isBn ? 'বাতিল' : 'Cancel'}
              </button>
            </div>
          </form>
        </div>
      )}
    </ErpShell>
  );
}
