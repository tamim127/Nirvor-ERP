'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { type AppLocale, getInitialLocale, readStoredLocale, toBnDigits } from '../lib/i18n';
import { AdminShell } from './admin-shell';

const REVENUE_BARS = [
  { month: 'Jan', monthBn: 'জানু', h: 36, lineY: 138 },
  { month: 'Feb', monthBn: 'ফেব', h: 42, lineY: 130 },
  { month: 'Mar', monthBn: 'মার্চ', h: 52, lineY: 122 },
  { month: 'Apr', monthBn: 'এপ্রিল', h: 60, lineY: 112 },
  { month: 'May', monthBn: 'মে', h: 70, lineY: 102 },
  { month: 'Jun', monthBn: 'জুন', h: 78, lineY: 92 },
  { month: 'Jul', monthBn: 'জুলাই', h: 86, lineY: 84 },
  { month: 'Aug', monthBn: 'আগ', h: 96, lineY: 74 },
  { month: 'Sep', monthBn: 'সেপ্টে', h: 104, lineY: 66 },
  { month: 'Oct', monthBn: 'অক্টো', h: 116, lineY: 56 },
  { month: 'Nov', monthBn: 'নভে', h: 128, lineY: 44 },
];

const PLAN_LABELS_BN: Record<string, string> = {
  Starter: 'স্টার্টার',
  Business: 'বিজনেস',
  Professional: 'প্রফেশনাল',
  Enterprise: 'এন্টারপ্রাইজ',
};

const STATUS_LABELS_BN: Record<string, string> = {
  Active: 'সক্রিয়',
  System: 'সিস্টেম',
  Admin: 'অ্যাডমিন',
};

const RECENT_TENANTS = [
  {
    name: 'ABC Trading Ltd.',
    plan: 'Business',
    users: 120,
    modules: 12,
    started: 'Nov 28, 2026',
    status: 'Active',
  },
  {
    name: 'Dhaka Apparel Co.',
    plan: 'Professional',
    users: 340,
    modules: 15,
    started: 'Nov 27, 2026',
    status: 'Active',
  },
  {
    name: 'Green Mart Retail',
    plan: 'Starter',
    users: 25,
    modules: 8,
    started: 'Nov 26, 2026',
    status: 'Active',
  },
  {
    name: 'Khan & Sons Ltd.',
    plan: 'Business',
    users: 95,
    modules: 11,
    started: 'Nov 25, 2026',
    status: 'Active',
  },
  {
    name: 'Nexora Pharma',
    plan: 'Enterprise',
    users: 520,
    modules: 16,
    started: 'Nov 24, 2026',
    status: 'Active',
  },
];

const PLATFORM_EVENTS = [
  {
    time: 'Nov 30, 2026, 10:24 AM',
    timeBn: '৩০ নভে ২০২৬, সকাল ১০:২৪',
    event: 'Tenant Created',
    eventBn: 'টেন্যান্ট তৈরি হয়েছে',
    details: 'New tenant "Prime Foods Ltd." registered',
    detailsBn: 'নতুন টেন্যান্ট "Prime Foods Ltd." নিবন্ধিত হয়েছে',
    by: 'System',
  },
  {
    time: 'Nov 30, 2026, 09:17 AM',
    timeBn: '৩০ নভে ২০২৬, সকাল ০৯:১৭',
    event: 'Subscription Updated',
    eventBn: 'সাবস্ক্রিপশন আপডেট হয়েছে',
    details: 'Plan changed to Enterprise (ABC Trading Ltd.)',
    detailsBn: 'প্ল্যান এন্টারপ্রাইজে পরিবর্তন করা হয়েছে (ABC Trading Ltd.)',
    by: 'Admin',
  },
  {
    time: 'Nov 29, 2026, 08:42 PM',
    timeBn: '২৯ নভে ২০২৬, রাত ০৮:৪২',
    event: 'Module Enabled',
    eventBn: 'মডিউল চালু হয়েছে',
    details: 'Manufacturing module enabled for 3 tenants',
    detailsBn: '৩টি টেন্যান্টের জন্য ম্যানুফ্যাকচারিং মডিউল চালু করা হয়েছে',
    by: 'System',
  },
  {
    time: 'Nov 29, 2026, 04:11 PM',
    timeBn: '২৯ নভে ২০২৬, বিকেল ০৪:১১',
    event: 'User Limit Increased',
    eventBn: 'ইউজার লিমিট বাড়ানো হয়েছে',
    details: '+100 users (Dhaka Apparel Co.)',
    detailsBn: '+১০০ জন ইউজার (Dhaka Apparel Co.)',
    by: 'Admin',
  },
];

export default function AdminOverviewPage() {
  const [dateRange, setDateRange] = useState('Nov 1 – Nov 30, 2026');
  const [locale, setLocale] = useState<AppLocale>(() => getInitialLocale());
  const bn = locale === 'bn';
  const num = (v: string | number) => (bn ? toBnDigits(v) : String(v));

  useEffect(() => {
    setLocale(readStoredLocale());
    const onLocale = (e: Event) => {
      const next = (e as CustomEvent<AppLocale>).detail;
      if (next === 'en' || next === 'bn') setLocale(next);
    };
    window.addEventListener('nirvor:localechange', onLocale);
    return () => window.removeEventListener('nirvor:localechange', onLocale);
  }, []);

  return (
    <AdminShell>
      <div className="adm-breadcrumb">
        <Link href="/admin">{bn ? 'সুপার অ্যাডমিন' : 'Super Admin'}</Link>
        <span>›</span>
        <span>{bn ? 'প্ল্যাটফর্ম ওভারভিউ' : 'Platform Overview'}</span>
      </div>

      <div className="adm-page-header">
        <div>
          <h1 className="adm-page-title">
            {bn ? 'SaaS প্ল্যাটফর্ম অ্যাডমিনিস্ট্রেশন' : 'SaaS Platform Administration'}
          </h1>
          <p className="adm-page-sub">
            {bn
              ? 'নির্ভর ERP-এর টেন্যান্ট, সাবস্ক্রিপশন, ব্যবহার এবং সামগ্রিক প্ল্যাটফর্মের অবস্থা পরিচালনা করুন।'
              : 'Manage tenants, subscriptions, usage and overall platform health of Nirvor ERP.'}
          </p>
        </div>

        <div className="adm-header-actions">
          <select
            className="adm-select"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            aria-label={bn ? 'প্ল্যাটফর্ম তারিখ সীমা' : 'Platform date range'}
          >
            <option value="Nov 1 – Nov 30, 2026">
              {bn ? '১ নভে – ৩০ নভে, ২০২৬' : 'Nov 1 – Nov 30, 2026'}
            </option>
            <option value="Last 90 Days">{bn ? 'গত ৯০ দিন' : 'Last 90 Days'}</option>
          </select>
          <Link href="/admin/tenants" className="adm-btn adm-btn-primary">
            {bn ? '+ টেন্যান্ট তৈরি করুন' : '+ Create Tenant'}
          </Link>
        </div>
      </div>

      {/* 5 Platform KPIs */}
      <section className="adm-kpi-5" aria-label={bn ? 'প্ল্যাটফর্ম KPI সমূহ' : 'Platform KPIs'}>
        <article className="adm-kpi-card">
          <div className="adm-kpi-icon" aria-hidden="true">
            ⌂
          </div>
          <div>
            <div className="adm-list-sub">{bn ? 'মোট টেন্যান্ট' : 'Total Tenants'}</div>
            <div className="adm-kpi-value">{num(248)}</div>
            <div style={{ fontSize: '12px', color: '#0a8f5b', fontWeight: 600 }}>
              ↑ +{num('12.7%')}
            </div>
          </div>
        </article>
        <article className="adm-kpi-card">
          <div className="adm-kpi-icon" aria-hidden="true">
            👥
          </div>
          <div>
            <div className="adm-list-sub">{bn ? 'সক্রিয় টেন্যান্ট' : 'Active Tenants'}</div>
            <div className="adm-kpi-value">{num(231)}</div>
            <div className="adm-list-sub">
              {bn ? `মোটের ${toBnDigits('92.9%')}` : '92.9% of total'}
            </div>
          </div>
        </article>
        <article className="adm-kpi-card">
          <div className="adm-kpi-icon" aria-hidden="true">
            ৳
          </div>
          <div>
            <div className="adm-list-sub">{bn ? 'সাবস্ক্রিপশন (MRR)' : 'Subscriptions (MRR)'}</div>
            <div className="adm-kpi-value">{bn ? '৳ ২৪,৮০,০০০' : 'BDT 24,80,000'}</div>
            <div style={{ fontSize: '12px', color: '#0a8f5b', fontWeight: 600 }}>
              ↑ +{num('18.4%')}
            </div>
          </div>
        </article>
        <article className="adm-kpi-card">
          <div className="adm-kpi-icon" aria-hidden="true">
            ★
          </div>
          <div>
            <div className="adm-list-sub">{bn ? 'সক্রিয় ইউজার' : 'Active Users'}</div>
            <div className="adm-kpi-value">{num('6,420')}</div>
            <div style={{ fontSize: '12px', color: '#0a8f5b', fontWeight: 600 }}>
              ↑ +{num('15.9%')}
            </div>
          </div>
        </article>
        <article className="adm-kpi-card">
          <div className="adm-kpi-icon" aria-hidden="true">
            ◫
          </div>
          <div>
            <div className="adm-list-sub">{bn ? 'চালু মডিউল' : 'Enabled Modules'}</div>
            <div className="adm-kpi-value">{num('14 / 18')}</div>
          </div>
        </article>
      </section>

      {/* Middle Row: Growth Chart, Subscription Donut, System Health */}
      <section className="adm-mid-grid">
        <article className="adm-card">
          <div className="adm-card-head">
            <h2 className="adm-card-title">
              {bn ? 'প্ল্যাটফর্ম আয় ও টেন্যান্ট বৃদ্ধি' : 'Platform Revenue & Tenant Growth'}
            </h2>
            <span className="adm-badge adm-badge-success">
              {bn ? '২৪৮ টেন্যান্ট • ৳ ২৪.৮ লাখ' : '248 Tenants • BDT 24.8 Lac'}
            </span>
          </div>
          <svg
            viewBox="0 0 540 190"
            style={{ width: '100%', height: 'auto', display: 'block' }}
            role="img"
            aria-label={bn ? 'প্ল্যাটফর্ম আয় ও টেন্যান্ট বৃদ্ধি' : 'Platform revenue and tenant growth'}
          >
            {[40, 80, 120, 160].map((y) => (
              <line key={y} x1="26" y1={y} x2="520" y2={y} stroke="#ebf2ef" strokeDasharray="4 4" />
            ))}
            {REVENUE_BARS.map((b, i) => {
              const x = 36 + i * 44;
              return (
                <g key={b.month}>
                  <rect
                    x={x}
                    y={165 - b.h}
                    width="22"
                    height={b.h}
                    rx="5"
                    fill="#0ea469"
                    opacity="0.88"
                  />
                  <text x={x + 11} y="183" textAnchor="middle" fontSize="11" fill="#5b706b">
                    {bn ? b.monthBn : b.month}
                  </text>
                </g>
              );
            })}
            <path
              d={REVENUE_BARS.map(
                (b, i) => `${i === 0 ? 'M' : 'L'} ${47 + i * 44} ${b.lineY}`,
              ).join(' ')}
              fill="none"
              stroke="#04382c"
              strokeWidth="2.5"
            />
          </svg>
        </article>

        <article className="adm-card">
          <div className="adm-card-head">
            <h2 className="adm-card-title">
              {bn ? 'প্ল্যান অনুযায়ী সাবস্ক্রিপশন' : 'Subscription by Plan'}
            </h2>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <svg
              width="144"
              height="144"
              viewBox="0 0 160 160"
              aria-label={bn ? 'প্ল্যান অনুযায়ী সাবস্ক্রিপশন বিবরণ' : 'Subscription by plan breakdown'}
            >
              <circle
                cx="80"
                cy="80"
                r="54"
                fill="none"
                stroke="#04382c"
                strokeWidth="22"
                strokeDasharray="51 340"
                transform="rotate(-90 80 80)"
              />
              <circle
                cx="80"
                cy="80"
                r="54"
                fill="none"
                stroke="#0a8f5b"
                strokeWidth="22"
                strokeDasharray="108 340"
                strokeDashoffset="-51"
                transform="rotate(-90 80 80)"
              />
              <circle
                cx="80"
                cy="80"
                r="54"
                fill="none"
                stroke="#3fd092"
                strokeWidth="22"
                strokeDasharray="131 340"
                strokeDashoffset="-159"
                transform="rotate(-90 80 80)"
              />
              <circle
                cx="80"
                cy="80"
                r="54"
                fill="none"
                stroke="#a6ebd0"
                strokeWidth="22"
                strokeDasharray="50 340"
                strokeDashoffset="-290"
                transform="rotate(-90 80 80)"
              />
              <text x="80" y="76" textAnchor="middle" fontSize="22" fontWeight="800" fill="#112420">
                {num(248)}
              </text>
              <text x="80" y="95" textAnchor="middle" fontSize="11.5" fill="#5b706b">
                {bn ? 'টেন্যান্ট' : 'Tenants'}
              </text>
            </svg>
            <div className="adm-list-stack" style={{ flex: 1, minWidth: '140px' }}>
              <div className="adm-list-row">
                <span>{bn ? 'এন্টারপ্রাইজ' : 'Enterprise'}</span>
                <strong>{num('37 (14.9%)')}</strong>
              </div>
              <div className="adm-list-row">
                <span>{bn ? 'প্রফেশনাল' : 'Professional'}</span>
                <strong>{num('79 (31.9%)')}</strong>
              </div>
              <div className="adm-list-row">
                <span>{bn ? 'বিজনেস' : 'Business'}</span>
                <strong>{num('96 (38.7%)')}</strong>
              </div>
              <div className="adm-list-row">
                <span>{bn ? 'স্টার্টার' : 'Starter'}</span>
                <strong>{num('36 (14.5%)')}</strong>
              </div>
            </div>
          </div>
        </article>

        <article className="adm-card">
          <div className="adm-card-head">
            <h2 className="adm-card-title">{bn ? 'সিস্টেম হেলথ' : 'System Health'}</h2>
            <span className="adm-badge adm-badge-success">
              {bn ? '● সব সচল' : '● All Operational'}
            </span>
          </div>
          <div className="adm-list-stack">
            <div className="adm-list-row">
              <span>{bn ? 'অ্যাপ্লিকেশন সার্ভার' : 'Application Server'}</span>
              <span className="adm-badge adm-badge-success">{num('99.98%')}</span>
            </div>
            <div className="adm-list-row">
              <span>{bn ? 'ডেটাবেস' : 'Database'}</span>
              <span className="adm-badge adm-badge-success">{num('99.97%')}</span>
            </div>
            <div className="adm-list-row">
              <span>{bn ? 'ফাইল স্টোরেজ' : 'File Storage'}</span>
              <span className="adm-badge adm-badge-success">{num('99.99%')}</span>
            </div>
            <div className="adm-list-row">
              <span>{bn ? 'API ও ইন্টিগ্রেশন' : 'API & Integrations'}</span>
              <span className="adm-badge adm-badge-success">{num('99.95%')}</span>
            </div>
          </div>
        </article>
      </section>

      {/* Bottom Row: Recent Tenants, Platform Usage, Operational Alerts */}
      <section className="adm-bot-grid">
        <article className="adm-card">
          <div className="adm-card-head">
            <h2 className="adm-card-title">{bn ? 'সাম্প্রতিক টেন্যান্টসমূহ' : 'Recent Tenants'}</h2>
            <Link href="/admin/tenants" className="adm-row-btn">
              {bn ? 'সব টেন্যান্ট দেখুন →' : 'View All Tenants →'}
            </Link>
          </div>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>{bn ? 'টেন্যান্ট' : 'Tenant'}</th>
                  <th>{bn ? 'প্ল্যান' : 'Plan'}</th>
                  <th>{bn ? 'ইউজার' : 'Users'}</th>
                  <th>{bn ? 'মডিউল' : 'Modules'}</th>
                  <th>{bn ? 'অবস্থা' : 'Status'}</th>
                </tr>
              </thead>
              <tbody>
                {RECENT_TENANTS.map((t) => (
                  <tr key={t.name}>
                    <td>
                      <Link href="/admin/tenants" className="adm-row-btn">
                        {t.name}
                      </Link>
                    </td>
                    <td>
                      <span className="adm-badge adm-badge-info">
                        {bn ? (PLAN_LABELS_BN[t.plan] ?? t.plan) : t.plan}
                      </span>
                    </td>
                    <td>{num(t.users)}</td>
                    <td>{num(t.modules)}</td>
                    <td>
                      <span className="adm-badge adm-badge-success">
                        {bn ? (STATUS_LABELS_BN[t.status] ?? t.status) : t.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <article className="adm-card">
          <div className="adm-card-head">
            <h2 className="adm-card-title">{bn ? 'প্ল্যাটফর্ম ব্যবহার' : 'Platform Usage'}</h2>
            <span className="adm-list-sub">{bn ? 'চলতি মেয়াদ' : 'Current Period'}</span>
          </div>
          <div className="adm-list-stack">
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
                <span>{bn ? 'স্টোরেজ' : 'Storage'}</span>
                <strong>{num('1.92 TB / 3.00 TB (64%)')}</strong>
              </div>
              <div className="adm-usage-track">
                <div className="adm-usage-fill" style={{ width: '64%' }} />
              </div>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
                <span>{bn ? 'API রিকোয়েস্ট' : 'API Requests'}</span>
                <strong>{num('4.28 M / 5.00 M (86%)')}</strong>
              </div>
              <div className="adm-usage-track">
                <div className="adm-usage-fill" style={{ width: '86%' }} />
              </div>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
                <span>{bn ? 'সক্রিয় ইউজার' : 'Active Users'}</span>
                <strong>{num('6,420 / 8,000 (80%)')}</strong>
              </div>
              <div className="adm-usage-track">
                <div className="adm-usage-fill" style={{ width: '80%' }} />
              </div>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
                <span>{bn ? 'ফাইল আপলোড' : 'File Uploads'}</span>
                <strong>{num('128,430 / 200,000 (64%)')}</strong>
              </div>
              <div className="adm-usage-track">
                <div className="adm-usage-fill" style={{ width: '64%' }} />
              </div>
            </div>
          </div>
        </article>

        <article className="adm-card">
          <div className="adm-card-head">
            <h2 className="adm-card-title">{bn ? 'অপারেশনাল অ্যালার্ট' : 'Operational Alerts'}</h2>
          </div>
          <div className="adm-list-stack">
            <div className="adm-list-row">
              <div>
                <div className="adm-list-title">
                  {bn ? 'অতিরিক্ত API ব্যবহার (সীমার ৮৮%)' : 'High API usage (88% of limit)'}
                </div>
                <div className="adm-list-sub">
                  {bn ? '২টি টেন্যান্ট • ১০ মিনিট আগে' : '2 tenants • 10 min ago'}
                </div>
              </div>
              <span className="adm-badge adm-badge-danger">{bn ? 'উচ্চ' : 'High'}</span>
            </div>
            <div className="adm-list-row">
              <div>
                <div className="adm-list-title">
                  {bn ? 'পেমেন্টের সময় ঘনিয়ে এসেছে' : 'Payment due soon'}
                </div>
                <div className="adm-list-sub">
                  {bn ? '৫টি টেন্যান্ট • ১ ঘণ্টা আগে' : '5 tenants • 1 hour ago'}
                </div>
              </div>
              <span className="adm-badge adm-badge-warning">{bn ? 'বিলিং' : 'Billing'}</span>
            </div>
            <div className="adm-list-row">
              <div>
                <div className="adm-list-title">
                  {bn ? 'নতুন টেন্যান্ট সাইন আপ' : 'New tenant signup'}
                </div>
                <div className="adm-list-sub">
                  {bn
                    ? 'ABC Manufacturing Ltd. • ২ ঘণ্টা আগে'
                    : 'ABC Manufacturing Ltd. • 2 hours ago'}
                </div>
              </div>
              <span className="adm-badge adm-badge-info">{bn ? 'তথ্য' : 'Info'}</span>
            </div>
          </div>
        </article>
      </section>

      <section
        className="adm-card"
        aria-label={bn ? 'সাম্প্রতিক প্ল্যাটফর্ম ইভেন্টসমূহ' : 'Recent Platform Events'}
      >
        <div className="adm-card-head">
          <h2 className="adm-card-title">
            {bn ? 'সাম্প্রতিক প্ল্যাটফর্ম ইভেন্টসমূহ' : 'Recent Platform Events'}
          </h2>
          <Link href="/admin/tenants" className="adm-row-btn">
            {bn ? 'সব লগ দেখুন →' : 'View All Logs →'}
          </Link>
        </div>
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>{bn ? 'সময়' : 'Time'}</th>
                <th>{bn ? 'ইভেন্ট' : 'Event'}</th>
                <th>{bn ? 'বিবরণ' : 'Details'}</th>
                <th>{bn ? 'সম্পাদনকারী' : 'Initiated By'}</th>
              </tr>
            </thead>
            <tbody>
              {PLATFORM_EVENTS.map((ev) => (
                <tr key={ev.time}>
                  <td>{bn ? ev.timeBn : ev.time}</td>
                  <td>
                    <strong>{bn ? ev.eventBn : ev.event}</strong>
                  </td>
                  <td>{bn ? ev.detailsBn : ev.details}</td>
                  <td>
                    <span className="adm-badge adm-badge-neutral">
                      {bn ? (STATUS_LABELS_BN[ev.by] ?? ev.by) : ev.by}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AdminShell>
  );
}
