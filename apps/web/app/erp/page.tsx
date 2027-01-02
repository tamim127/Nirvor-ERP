'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getAuthSession, getCachedAuthSession } from '../lib/auth-session';
import {
  type AppLocale,
  formatMoneyLocale,
  getInitialLocale,
  readStoredLocale,
  toBnDigits,
} from '../lib/i18n';
import { ErpShell } from './erp-shell';

interface RevenuePoint {
  month: string;
  monthBn: string;
  label: string;
  labelBn: string;
  amount: string;
  amountBn: string;
  amountNum: number;
}

function formatBdtCompact(total: number, isBn: boolean): string {
  const formatted = new Intl.NumberFormat('en-IN').format(total);
  return isBn ? `৳ ${toBnDigits(formatted)}` : `BDT ${formatted}`;
}

const CHART_Y_MAX = 1500000;
const CHART_TOP_Y = 36;
const CHART_BOTTOM_Y = 156;

function valueToChartY(amountNum: number): number {
  const clamped = Math.max(0, Math.min(CHART_Y_MAX, amountNum));
  return Math.round(CHART_BOTTOM_Y - (clamped / CHART_Y_MAX) * (CHART_BOTTOM_Y - CHART_TOP_Y));
}

const REVENUE_6M: RevenuePoint[] = [
  {
    month: 'Jun',
    monthBn: 'জুন',
    label: 'Jun 2026',
    labelBn: 'জুন ২০২৬',
    amount: 'BDT 5,20,000',
    amountBn: '৳ ৫,২০,০০০',
    amountNum: 520000,
  },
  {
    month: 'Jul',
    monthBn: 'জুলাই',
    label: 'Jul 2026',
    labelBn: 'জুলাই ২০২৬',
    amount: 'BDT 7,80,000',
    amountBn: '৳ ৭,৮০,০০০',
    amountNum: 780000,
  },
  {
    month: 'Aug',
    monthBn: 'আগস্ট',
    label: 'Aug 2026',
    labelBn: 'আগস্ট ২০২৬',
    amount: 'BDT 9,60,000',
    amountBn: '৳ ৯,৬০,০০০',
    amountNum: 960000,
  },
  {
    month: 'Sep',
    monthBn: 'সেপ্টে',
    label: 'Sep 2026',
    labelBn: 'সেপ্টেম্বর ২০২৬',
    amount: 'BDT 7,40,000',
    amountBn: '৳ ৭,৪০,০০০',
    amountNum: 740000,
  },
  {
    month: 'Oct',
    monthBn: 'অক্টো',
    label: 'Oct 2026',
    labelBn: 'অক্টোবর ২০২৬',
    amount: 'BDT 10,80,000',
    amountBn: '৳ ১০,৮০,০০০',
    amountNum: 1080000,
  },
  {
    month: 'Nov',
    monthBn: 'নভে',
    label: 'Nov 2026',
    labelBn: 'নভেম্বর ২০২৬',
    amount: 'BDT 12,46,000',
    amountBn: '৳ ১২,৪৬,০০০',
    amountNum: 1246000,
  },
];

const REVENUE_12M: RevenuePoint[] = [
  {
    month: 'Jan',
    monthBn: 'জানু',
    label: 'Jan 2026',
    labelBn: 'জানুয়ারি ২০২৬',
    amount: 'BDT 4,80,000',
    amountBn: '৳ ৪,৮০,০০০',
    amountNum: 480000,
  },
  {
    month: 'Mar',
    monthBn: 'মার্চ',
    label: 'Mar 2026',
    labelBn: 'মার্চ ২০২৬',
    amount: 'BDT 6,40,000',
    amountBn: '৳ ৬,৪০,০০০',
    amountNum: 640000,
  },
  {
    month: 'May',
    monthBn: 'মে',
    label: 'May 2026',
    labelBn: 'মে ২০২৬',
    amount: 'BDT 7,90,000',
    amountBn: '৳ ৭,৯০,০০০',
    amountNum: 790000,
  },
  {
    month: 'Jul',
    monthBn: 'জুলাই',
    label: 'Jul 2026',
    labelBn: 'জুলাই ২০২৬',
    amount: 'BDT 8,60,000',
    amountBn: '৳ ৮,৬০,০০০',
    amountNum: 860000,
  },
  {
    month: 'Sep',
    monthBn: 'সেপ্টে',
    label: 'Sep 2026',
    labelBn: 'সেপ্টেম্বর ২০২৬',
    amount: 'BDT 10,10,000',
    amountBn: '৳ ১০,১০,০০০',
    amountNum: 1010000,
  },
  {
    month: 'Nov',
    monthBn: 'নভে',
    label: 'Nov 2026',
    labelBn: 'নভেম্বর ২০২৬',
    amount: 'BDT 12,46,000',
    amountBn: '৳ ১২,৪৬,০০০',
    amountNum: 1246000,
  },
];

type DateSnapshot = 'today' | 'yesterday' | 'month';

const SNAPSHOT_KPIS: Record<
  DateSnapshot,
  {
    sales: string;
    salesTrend: string;
    purchase: string;
    purchaseTrend: string;
    inventory: string;
    inventoryTrend: string;
    employees: string;
    employeesTrend: string;
  }
> = {
  today: {
    sales: 'BDT 12,46,000',
    salesTrend: '+12.5%',
    purchase: 'BDT 8,20,500',
    purchaseTrend: '+4.1%',
    inventory: 'BDT 24,75,000',
    inventoryTrend: '+2.8%',
    employees: '48',
    employeesTrend: '+2',
  },
  yesterday: {
    sales: 'BDT 10,85,400',
    salesTrend: '+8.2%',
    purchase: 'BDT 6,95,000',
    purchaseTrend: '+2.4%',
    inventory: 'BDT 24,42,000',
    inventoryTrend: '+1.9%',
    employees: '48',
    employeesTrend: '+2',
  },
  month: {
    sales: 'BDT 72,40,000',
    salesTrend: '+18.2%',
    purchase: 'BDT 46,10,000',
    purchaseTrend: '+6.7%',
    inventory: 'BDT 24,75,000',
    inventoryTrend: '+2.8%',
    employees: '48',
    employeesTrend: '+2',
  },
};

interface ApprovalItem {
  id: string;
  title: string;
  titleBn: string;
  code: string;
  value: string;
  valueBn: string;
  status: 'Awaiting' | 'Pending' | 'Approved' | 'Rejected';
}

const INITIAL_APPROVALS: ApprovalItem[] = [
  {
    id: 'a1',
    title: 'Purchase Request',
    titleBn: 'পারচেজ রিকোয়েস্ট',
    code: 'PR-2026-1184',
    value: 'BDT 3,50,000',
    valueBn: '৳ ৩,৫০,০০০',
    status: 'Awaiting',
  },
  {
    id: 'a2',
    title: 'Leave Request',
    titleBn: 'ছুটির আবেদন',
    code: 'LEAVE-0942',
    value: 'Nov 30 - Dec 02',
    valueBn: '৩০ নভে - ০২ ডিসে',
    status: 'Pending',
  },
  {
    id: 'a3',
    title: 'Expense Claim',
    titleBn: 'খরচের ক্লেইম',
    code: 'EXP-0716',
    value: 'BDT 12,500',
    valueBn: '৳ ১২,৫০০',
    status: 'Pending',
  },
  {
    id: 'a4',
    title: 'Item Requisition',
    titleBn: 'আইটেম রিকুইজিশন',
    code: 'REQ-2033',
    value: '50 Units',
    valueBn: '৫০ ইউনিট',
    status: 'Awaiting',
  },
];

const RECENT_ACTIVITY = [
  {
    id: 'r1',
    title: 'New sales invoice created',
    titleBn: 'নতুন সেলস ইনভয়েস তৈরি হয়েছে',
    meta: 'INV-2026-0346 • BDT 1,25,000',
    metaBn: 'INV-2026-0346 • ৳ ১,২৫,০০০',
    time: '10:24 AM',
    timeBn: '১০:২৪ সকাল',
  },
  {
    id: 'r2',
    title: 'New employee added',
    titleBn: 'নতুন কর্মী যুক্ত হয়েছেন',
    meta: 'Tanvir Hasan • Sales Executive',
    metaBn: 'তানভীর হাসান • সেলস এক্সিকিউটিভ',
    time: '09:58 AM',
    timeBn: '০৯:৫৮ সকাল',
  },
  {
    id: 'r3',
    title: 'Stock updated',
    titleBn: 'স্টক আপডেট হয়েছে',
    meta: 'Laptop (LP-014) • +10 Units',
    metaBn: 'ল্যাপটপ (LP-014) • +১০ ইউনিট',
    time: '09:32 AM',
    timeBn: '০৯:৩২ সকাল',
  },
  {
    id: 'r4',
    title: 'Purchase order approved',
    titleBn: 'পারচেজ অর্ডার অনুমোদিত হয়েছে',
    meta: 'PO-2026-0768 • BDT 2,80,000',
    metaBn: 'PO-2026-0768 • ৳ ২,৮০,০০০',
    time: 'Yesterday',
    timeBn: 'গতকাল',
  },
];

export default function ErpOverviewPage() {
  const [range, setRange] = useState<'6m' | '12m'>('6m');
  const [snapshot, setSnapshot] = useState<DateSnapshot>('today');
  const [selectedIndex, setSelectedIndex] = useState(5);
  const [quickOpen, setQuickOpen] = useState(false);
  const [approvals, setApprovals] = useState<ApprovalItem[]>(INITIAL_APPROVALS);
  const [toast, setToast] = useState<string | null>(null);
  const [locale, setLocale] = useState<AppLocale>(() => getInitialLocale());
  const [firstName, setFirstName] = useState(() => {
    const cached = getCachedAuthSession();
    return cached?.fullName.trim().split(/\s+/)[0] || '';
  });
  const [orgName, setOrgName] = useState(
    () => getCachedAuthSession()?.organizationName || 'ABC Trading Ltd.',
  );

  useEffect(() => {
    setLocale(readStoredLocale());
    const applySession = () => {
      const session = getAuthSession();
      if (session) {
        const namePart = session.fullName.trim().split(/\s+/)[0];
        setFirstName(namePart || '');
        if (session.organizationName) setOrgName(session.organizationName);
      } else {
        setFirstName('');
      }
    };
    applySession();
    const onLocale = (e: Event) => {
      const next = (e as CustomEvent<AppLocale>).detail;
      if (next === 'en' || next === 'bn') setLocale(next);
    };
    window.addEventListener('nirvor:localechange', onLocale);
    window.addEventListener('nirvor:sessionchange', applySession);
    return () => {
      window.removeEventListener('nirvor:localechange', onLocale);
      window.removeEventListener('nirvor:sessionchange', applySession);
    };
  }, []);

  const isBn = locale === 'bn';
  const kpi = SNAPSHOT_KPIS[snapshot];
  const series = range === '6m' ? REVENUE_6M : REVENUE_12M;
  const seriesTotal = series.reduce((sum, pt) => sum + pt.amountNum, 0);
  const fallbackPoint = REVENUE_6M[5] as RevenuePoint;
  const activePoint = series[selectedIndex] ?? series[series.length - 1] ?? fallbackPoint;
  const xCoords = [44, 136, 228, 320, 412, 504];

  const linePath = series
    .map(
      (pt, idx) => `${idx === 0 ? 'M' : 'L'} ${xCoords[idx] ?? 44} ${valueToChartY(pt.amountNum)}`,
    )
    .join(' ');
  const areaPath = `${linePath} L ${xCoords[series.length - 1] ?? 504} ${CHART_BOTTOM_Y} L ${xCoords[0] ?? 44} ${CHART_BOTTOM_Y} Z`;

  const handleApproval = (id: string, code: string, decision: 'Approved' | 'Rejected') => {
    setApprovals((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: decision } : item)),
    );
    const label =
      decision === 'Approved' ? (isBn ? 'অনুমোদিত' : 'Approved') : isBn ? 'প্রত্যাখ্যাত' : 'Rejected';
    setToast(`${label}: ${code}`);
    setTimeout(() => setToast(null), 2600);
  };

  const pendingCount = approvals.filter(
    (a) => a.status === 'Awaiting' || a.status === 'Pending',
  ).length;

  return (
    <ErpShell>
      <div className="erp-page-header">
        <div>
          <h1 className="erp-page-title">
            {isBn
              ? firstName
                ? `সুপ্রভাত, ${firstName}`
                : 'সুপ্রভাত'
              : firstName
                ? `Good Morning, ${firstName}`
                : 'Good Morning'}
          </h1>
          <p className="erp-page-sub">
            {isBn
              ? `আজ ${orgName}-এ আপনার ব্যবসার সারসংক্ষেপ দেখুন।`
              : `Here's what's happening at ${orgName} today.`}
          </p>
        </div>

        <div className="erp-header-actions" style={{ position: 'relative' }}>
          <select
            className="erp-select"
            value={snapshot}
            onChange={(e) => setSnapshot(e.target.value as DateSnapshot)}
            aria-label={isBn ? 'ড্যাশবোর্ডের তারিখ নির্বাচন' : 'Dashboard date'}
          >
            <option value="today">{isBn ? '৩০ নভেম্বর, ২০২৬' : 'Nov 30, 2026'}</option>
            <option value="yesterday">{isBn ? '২৯ নভেম্বর, ২০২৬' : 'Nov 29, 2026'}</option>
            <option value="month">{isBn ? 'চলতি মাস' : 'This Month'}</option>
          </select>

          <button
            type="button"
            className="erp-btn erp-btn-primary"
            aria-expanded={quickOpen}
            onClick={() => setQuickOpen((prev) => !prev)}
          >
            {isBn ? '+ কুইক অ্যাকশন' : '+ Quick Actions'}
          </button>

          {quickOpen ? (
            <div className="erp-notif-popover" role="menu" aria-label="Quick actions">
              <div className="erp-notif-title">
                <span>{isBn ? 'কুইক অ্যাকশন' : 'Quick Actions'}</span>
                <button
                  type="button"
                  className="erp-row-trigger"
                  onClick={() => setQuickOpen(false)}
                >
                  {isBn ? 'বন্ধ' : 'Close'}
                </button>
              </div>
              <div className="erp-list-stack">
                <Link
                  href="/erp/sales"
                  className="erp-btn erp-btn-sm"
                  onClick={() => setQuickOpen(false)}
                >
                  {isBn ? '+ নতুন সেলস অর্ডার' : '+ Create Sales Order'}
                </Link>
                <Link
                  href="/erp/pos"
                  className="erp-btn erp-btn-sm"
                  onClick={() => setQuickOpen(false)}
                >
                  {isBn ? 'পয়েন্ট অব সেল (POS) খুলুন' : 'Open Point of Sale'}
                </Link>
                <Link
                  href="/erp/crm"
                  className="erp-btn erp-btn-sm"
                  onClick={() => setQuickOpen(false)}
                >
                  {isBn ? '+ নতুন CRM লিড' : '+ Add CRM Lead'}
                </Link>
                <Link
                  href="/erp/procurement"
                  className="erp-btn erp-btn-sm"
                  onClick={() => setQuickOpen(false)}
                >
                  {isBn ? '+ নতুন পারচেজ অর্ডার' : '+ Create Purchase Order'}
                </Link>
                <Link
                  href="/erp/inventory"
                  className="erp-btn erp-btn-sm"
                  onClick={() => setQuickOpen(false)}
                >
                  {isBn ? '+ নতুন প্রোডাক্ট যোগ করুন' : '+ Add Inventory Product'}
                </Link>
                <Link
                  href="/erp/finance/expenses"
                  className="erp-btn erp-btn-sm"
                  onClick={() => setQuickOpen(false)}
                >
                  {isBn ? '+ খরচ এন্ট্রি করুন' : '+ Record Expense'}
                </Link>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* 4 BDT KPI Cards */}
      <section className="erp-kpi-grid-4" aria-label="Key performance indicators">
        <article className="erp-kpi-card">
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
              <rect x="2" y="6" width="20" height="12" rx="2" />
              <circle cx="12" cy="12" r="2.5" />
            </svg>
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">{isBn ? 'মোট বিক্রয়' : 'Total Sales'}</div>
            <div className="erp-kpi-value">{formatMoneyLocale(kpi.sales, locale)}</div>
            <div className="erp-kpi-trend">
              ↑ {isBn ? toBnDigits(kpi.salesTrend) : kpi.salesTrend}{' '}
              <span>{isBn ? 'গত মাসের তুলনায়' : 'vs. last month'}</span>
            </div>
          </div>
        </article>

        <article className="erp-kpi-card">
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
              <circle cx="9" cy="20" r="1" />
              <circle cx="19" cy="20" r="1" />
              <path d="M2 3h3l2.5 12h11l2-8H6" />
            </svg>
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">{isBn ? 'মোট ক্রয়' : 'Total Purchase'}</div>
            <div className="erp-kpi-value">{formatMoneyLocale(kpi.purchase, locale)}</div>
            <div className="erp-kpi-trend">
              ↑ {isBn ? toBnDigits(kpi.purchaseTrend) : kpi.purchaseTrend}{' '}
              <span>{isBn ? 'গত মাসের তুলনায়' : 'vs. last month'}</span>
            </div>
          </div>
        </article>

        <article className="erp-kpi-card">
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
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
            </svg>
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">{isBn ? 'ইনভেন্টরি মূল্য' : 'Inventory Value'}</div>
            <div className="erp-kpi-value">{formatMoneyLocale(kpi.inventory, locale)}</div>
            <div className="erp-kpi-trend">
              ↑ {isBn ? toBnDigits(kpi.inventoryTrend) : kpi.inventoryTrend}{' '}
              <span>{isBn ? 'গত মাসের তুলনায়' : 'vs. last month'}</span>
            </div>
          </div>
        </article>

        <article className="erp-kpi-card">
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
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
            </svg>
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">{isBn ? 'সক্রিয় কর্মী' : 'Active Employees'}</div>
            <div className="erp-kpi-value">{isBn ? toBnDigits(kpi.employees) : kpi.employees}</div>
            <div className="erp-kpi-trend">
              ↑ {isBn ? toBnDigits(kpi.employeesTrend) : kpi.employeesTrend}{' '}
              <span>{isBn ? 'এই মাসে নতুন' : 'new this month'}</span>
            </div>
          </div>
        </article>
      </section>

      {/* Revenue Overview + Stock Status */}
      <section className="erp-overview-mid">
        <article className="erp-card">
          <div className="erp-card-head">
            <div>
              <h2 className="erp-card-title">{isBn ? 'আয়ের সারসংক্ষেপ' : 'Revenue Overview'}</h2>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginTop: '6px',
                  flexWrap: 'wrap',
                }}
              >
                <strong style={{ fontSize: '22px' }} className="erp-tabular">
                  {formatBdtCompact(seriesTotal, isBn)}
                </strong>
                <span className="erp-badge erp-badge-success">
                  {isBn ? '↑ +১৮.২%' : '↑ +18.2%'}
                </span>
              </div>
              <div className="erp-list-sub" style={{ marginTop: '2px' }}>
                {isBn ? 'নির্বাচিত' : 'Selected'}:{' '}
                <strong>{isBn ? activePoint.labelBn : activePoint.label}</strong> —{' '}
                <span className="erp-tabular">
                  {isBn ? activePoint.amountBn : activePoint.amount}
                </span>
              </div>
            </div>

            <select
              className="erp-select"
              value={range}
              onChange={(e) => {
                setRange(e.target.value === '12m' ? '12m' : '6m');
                setSelectedIndex(5);
              }}
              aria-label={isBn ? 'আয়ের সময়সীমা' : 'Revenue timeframe'}
            >
              <option value="6m">{isBn ? 'গত ৬ মাস' : 'Last 6 Months'}</option>
              <option value="12m">{isBn ? 'গত ১২ মাস' : 'Last 12 Months'}</option>
            </select>
          </div>

          <div className="erp-chart-wrap">
            <svg
              viewBox="0 0 540 185"
              className="erp-chart-svg"
              role="img"
              aria-label="Revenue trend chart"
            >
              <defs>
                <linearGradient id="erpRevGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0ea469" stopOpacity="0.26" />
                  <stop offset="100%" stopColor="#0ea469" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              {[36, 76, 116, 156].map((gy) => (
                <line
                  key={gy}
                  x1="40"
                  y1={gy}
                  x2="520"
                  y2={gy}
                  stroke="#e7eeec"
                  strokeDasharray="4 4"
                />
              ))}
              <text x="4" y="40" fill="#6d817c" fontSize="11">
                {isBn ? '১৫লাখ' : '15L'}
              </text>
              <text x="4" y="80" fill="#6d817c" fontSize="11">
                {isBn ? '১০লাখ' : '10L'}
              </text>
              <text x="4" y="120" fill="#6d817c" fontSize="11">
                {isBn ? '৫লাখ' : '5L'}
              </text>
              <text x="4" y="160" fill="#6d817c" fontSize="11">
                {isBn ? '০' : '0'}
              </text>

              <path d={areaPath} fill="url(#erpRevGrad)" />
              <path
                d={linePath}
                fill="none"
                stroke="#067458"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {series.map((pt, idx) => {
                const cx = xCoords[idx];
                const cy = valueToChartY(pt.amountNum);
                const isSelected = idx === selectedIndex;
                return (
                  <g key={pt.month}>
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isSelected ? 6.5 : 4.5}
                      fill={isSelected ? '#04382c' : '#ffffff'}
                      stroke="#067458"
                      strokeWidth="2.5"
                    />
                    <text
                      x={cx}
                      y="178"
                      textAnchor="middle"
                      fill={isSelected ? '#0f2320' : '#5b706b'}
                      fontSize="11.5"
                      fontWeight={isSelected ? 700 : 500}
                    >
                      {isBn ? pt.monthBn : pt.month}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '10px' }}>
            {series.map((pt, idx) => (
              <button
                key={pt.month}
                type="button"
                className={`erp-btn erp-btn-sm ${idx === selectedIndex ? 'erp-btn-primary' : ''}`}
                onClick={() => setSelectedIndex(idx)}
              >
                {isBn ? pt.monthBn : pt.month}:{' '}
                {isBn ? pt.amountBn : pt.amount.replace('BDT ', '৳')}
              </button>
            ))}
          </div>
        </article>

        <article className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">{isBn ? 'স্টকের অবস্থা' : 'Stock Status'}</h2>
            <Link href="/erp/inventory" className="erp-row-trigger">
              {isBn ? 'ইনভেন্টরি →' : 'Inventory →'}
            </Link>
          </div>

          <div className="erp-donut-wrap">
            <svg width="166" height="166" viewBox="0 0 160 160" aria-label="Stock status breakdown">
              <circle cx="80" cy="80" r="56" fill="none" stroke="#edf2f0" strokeWidth="22" />
              <circle
                cx="80"
                cy="80"
                r="56"
                fill="none"
                stroke="#067458"
                strokeWidth="22"
                strokeDasharray="253 352"
                transform="rotate(-90 80 80)"
              />
              <circle
                cx="80"
                cy="80"
                r="56"
                fill="none"
                stroke="#f5b82e"
                strokeWidth="22"
                strokeDasharray="63 352"
                strokeDashoffset="-253"
                transform="rotate(-90 80 80)"
              />
              <circle
                cx="80"
                cy="80"
                r="56"
                fill="none"
                stroke="#f497a9"
                strokeWidth="22"
                strokeDasharray="36 352"
                strokeDashoffset="-316"
                transform="rotate(-90 80 80)"
              />
              <text x="80" y="76" textAnchor="middle" fontSize="22" fontWeight="800" fill="#112420">
                {isBn ? '১,২৪৮' : '1,248'}
              </text>
              <text x="80" y="95" textAnchor="middle" fontSize="11.5" fill="#5b706b">
                {isBn ? 'মোট আইটেম' : 'Total Items'}
              </text>
            </svg>

            <div className="erp-donut-legend">
              <div className="erp-legend-row">
                <div className="erp-legend-left">
                  <span className="erp-legend-dot" style={{ background: '#067458' }} />
                  <div>
                    <div className="erp-list-title">{isBn ? 'স্টকে আছে' : 'In Stock'}</div>
                    <div className="erp-list-sub">{isBn ? '(৮৯৮ আইটেম)' : '(898 items)'}</div>
                  </div>
                </div>
                <strong className="erp-tabular">{isBn ? '৭২%' : '72%'}</strong>
              </div>

              <div className="erp-legend-row">
                <div className="erp-legend-left">
                  <span className="erp-legend-dot" style={{ background: '#f5b82e' }} />
                  <div>
                    <div className="erp-list-title">{isBn ? 'কম স্টক' : 'Low Stock'}</div>
                    <div className="erp-list-sub">{isBn ? '(২২৪ আইটেম)' : '(224 items)'}</div>
                  </div>
                </div>
                <strong className="erp-tabular">{isBn ? '১৮%' : '18%'}</strong>
              </div>

              <div className="erp-legend-row">
                <div className="erp-legend-left">
                  <span className="erp-legend-dot" style={{ background: '#f497a9' }} />
                  <div>
                    <div className="erp-list-title">{isBn ? 'স্টক শেষ' : 'Out of Stock'}</div>
                    <div className="erp-list-sub">{isBn ? '(১২৬ আইটেম)' : '(126 items)'}</div>
                  </div>
                </div>
                <strong className="erp-tabular">{isBn ? '১০%' : '10%'}</strong>
              </div>
            </div>
          </div>
        </article>
      </section>

      {/* Bottom 3-Column Row */}
      <section className="erp-overview-bot">
        <article className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">
              {isBn
                ? `অপেক্ষমাণ অনুমোদন (${toBnDigits(pendingCount)})`
                : `Pending Approvals (${pendingCount})`}
            </h2>
            <Link href="/erp/workflows/inbox" className="erp-row-trigger">
              {isBn ? 'সব দেখুন →' : 'View All →'}
            </Link>
          </div>

          <div className="erp-list-stack">
            {approvals.map((item) => (
              <div key={item.id} className="erp-list-row">
                <div className="erp-list-left">
                  <div className="erp-list-icon" aria-hidden="true">
                    ✓
                  </div>
                  <div>
                    <div className="erp-list-title">{isBn ? item.titleBn : item.title}</div>
                    <div className="erp-list-sub">
                      {item.code} • {isBn ? item.valueBn : item.value}
                    </div>
                  </div>
                </div>
                {item.status === 'Approved' ? (
                  <span className="erp-badge erp-badge-success">
                    {isBn ? 'অনুমোদিত' : 'Approved'}
                  </span>
                ) : item.status === 'Rejected' ? (
                  <span className="erp-badge erp-badge-danger">
                    {isBn ? 'প্রত্যাখ্যাত' : 'Rejected'}
                  </span>
                ) : (
                  <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                    <button
                      type="button"
                      className="erp-btn erp-btn-sm erp-btn-primary"
                      onClick={() => handleApproval(item.id, item.code, 'Approved')}
                    >
                      {isBn ? 'অনুমোদন' : 'Approve'}
                    </button>
                    <button
                      type="button"
                      className="erp-btn erp-btn-sm erp-btn-danger"
                      onClick={() => handleApproval(item.id, item.code, 'Rejected')}
                    >
                      {isBn ? 'বাতিল' : 'Reject'}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </article>

        <article className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">{isBn ? 'সাম্প্রতিক কার্যক্রম' : 'Recent Activity'}</h2>
            <Link href="/erp/notifications" className="erp-row-trigger">
              {isBn ? 'সব দেখুন →' : 'View All →'}
            </Link>
          </div>

          <div className="erp-list-stack">
            {RECENT_ACTIVITY.map((act) => (
              <div key={act.id} className="erp-list-row">
                <div>
                  <div className="erp-list-title">{isBn ? act.titleBn : act.title}</div>
                  <div className="erp-list-sub">{isBn ? act.metaBn : act.meta}</div>
                </div>
                <span className="erp-list-sub">{isBn ? act.timeBn : act.time}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">{isBn ? 'ব্যবসায়িক বিশ্লেষণ' : 'Business Insights'}</h2>
          </div>

          <div className="erp-list-stack">
            <Link href="/erp/analytics" className="erp-insight-item erp-insight-link">
              <span className="erp-badge erp-badge-success">↑</span>
              <div>
                <div className="erp-list-title">
                  {isBn ? 'বিক্রয় ১২.৫% বৃদ্ধি পেয়েছে' : 'Sales are up by 12.5%'}
                </div>
                <div className="erp-list-sub">
                  {isBn
                    ? 'গত মাসের তুলনায় ভালো অগ্রগতি!'
                    : 'Compared to last month. Keep the momentum!'}
                </div>
              </div>
            </Link>

            <Link href="/erp/inventory" className="erp-insight-item erp-insight-link">
              <span className="erp-badge erp-badge-warning">!</span>
              <div>
                <div className="erp-list-title">
                  {isBn ? '২২৪টি আইটেমের স্টক কম' : '224 items are running low'}
                </div>
                <div className="erp-list-sub">
                  {isBn
                    ? 'সরবরাহ ব্যাহত হওয়া এড়াতে দ্রুত রিস্টক করুন।'
                    : 'Consider restocking soon to avoid disruption.'}
                </div>
              </div>
            </Link>

            <Link href="/erp/finance/expenses" className="erp-insight-item erp-insight-link">
              <span className="erp-badge erp-badge-info">৳</span>
              <div>
                <div className="erp-list-title">
                  {isBn ? 'বকেয়া পাওনা: ৳ ৪,২৮,০০০' : 'Collection outstanding: BDT 4,28,000'}
                </div>
                <div className="erp-list-sub">
                  {isBn
                    ? '৮ জন বকেয়া গ্রাহকের সাথে ফলো-আপ করুন।'
                    : 'Follow up with 8 overdue customers.'}
                </div>
              </div>
            </Link>
          </div>
        </article>
      </section>

      {toast ? (
        <div className="erp-toast" role="status" aria-live="polite">
          {toast}
        </div>
      ) : null}
    </ErpShell>
  );
}
