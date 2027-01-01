'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AdminShell } from './admin-shell';

const REVENUE_BARS = [
  { month: 'Jan', h: 36, lineY: 138 },
  { month: 'Feb', h: 42, lineY: 130 },
  { month: 'Mar', h: 52, lineY: 122 },
  { month: 'Apr', h: 60, lineY: 112 },
  { month: 'May', h: 70, lineY: 102 },
  { month: 'Jun', h: 78, lineY: 92 },
  { month: 'Jul', h: 86, lineY: 84 },
  { month: 'Aug', h: 96, lineY: 74 },
  { month: 'Sep', h: 104, lineY: 66 },
  { month: 'Oct', h: 116, lineY: 56 },
  { month: 'Nov', h: 128, lineY: 44 },
];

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
    event: 'Tenant Created',
    details: 'New tenant "Prime Foods Ltd." registered',
    by: 'System',
  },
  {
    time: 'Nov 30, 2026, 09:17 AM',
    event: 'Subscription Updated',
    details: 'Plan changed to Enterprise (ABC Trading Ltd.)',
    by: 'Admin',
  },
  {
    time: 'Nov 29, 2026, 08:42 PM',
    event: 'Module Enabled',
    details: 'Manufacturing module enabled for 3 tenants',
    by: 'System',
  },
  {
    time: 'Nov 29, 2026, 04:11 PM',
    event: 'User Limit Increased',
    details: '+100 users (Dhaka Apparel Co.)',
    by: 'Admin',
  },
];

export default function AdminOverviewPage() {
  const [dateRange, setDateRange] = useState('Nov 1 – Nov 30, 2026');

  return (
    <AdminShell>
      <div className="adm-breadcrumb">
        <Link href="/admin">Super Admin</Link>
        <span>›</span>
        <span>Platform Overview</span>
      </div>

      <div className="adm-page-header">
        <div>
          <h1 className="adm-page-title">SaaS Platform Administration</h1>
          <p className="adm-page-sub">
            Manage tenants, subscriptions, usage and overall platform health of Nirvor ERP.
          </p>
        </div>

        <div className="adm-header-actions">
          <select
            className="adm-select"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            aria-label="Platform date range"
          >
            <option>Nov 1 – Nov 30, 2026</option>
            <option>Last 90 Days</option>
          </select>
          <Link href="/admin/tenants" className="adm-btn adm-btn-primary">
            + Create Tenant
          </Link>
        </div>
      </div>

      {/* 5 Platform KPIs */}
      <section className="adm-kpi-5" aria-label="Platform KPIs">
        <article className="adm-kpi-card">
          <div className="adm-kpi-icon" aria-hidden="true">
            ⌂
          </div>
          <div>
            <div className="adm-list-sub">Total Tenants</div>
            <div className="adm-kpi-value">248</div>
            <div style={{ fontSize: '12px', color: '#0a8f5b', fontWeight: 600 }}>↑ +12.7%</div>
          </div>
        </article>
        <article className="adm-kpi-card">
          <div className="adm-kpi-icon" aria-hidden="true">
            👥
          </div>
          <div>
            <div className="adm-list-sub">Active Tenants</div>
            <div className="adm-kpi-value">231</div>
            <div className="adm-list-sub">92.9% of total</div>
          </div>
        </article>
        <article className="adm-kpi-card">
          <div className="adm-kpi-icon" aria-hidden="true">
            ৳
          </div>
          <div>
            <div className="adm-list-sub">Subscriptions (MRR)</div>
            <div className="adm-kpi-value">BDT 24,80,000</div>
            <div style={{ fontSize: '12px', color: '#0a8f5b', fontWeight: 600 }}>↑ +18.4%</div>
          </div>
        </article>
        <article className="adm-kpi-card">
          <div className="adm-kpi-icon" aria-hidden="true">
            ★
          </div>
          <div>
            <div className="adm-list-sub">Active Users</div>
            <div className="adm-kpi-value">6,420</div>
            <div style={{ fontSize: '12px', color: '#0a8f5b', fontWeight: 600 }}>↑ +15.9%</div>
          </div>
        </article>
        <article className="adm-kpi-card">
          <div className="adm-kpi-icon" aria-hidden="true">
            ◫
          </div>
          <div>
            <div className="adm-list-sub">Enabled Modules</div>
            <div className="adm-kpi-value">14 / 18</div>
          </div>
        </article>
      </section>

      {/* Middle Row: Growth Chart, Subscription Donut, System Health */}
      <section className="adm-mid-grid">
        <article className="adm-card">
          <div className="adm-card-head">
            <h2 className="adm-card-title">Platform Revenue &amp; Tenant Growth</h2>
            <span className="adm-badge adm-badge-success">248 Tenants • BDT 24.8 Lac</span>
          </div>
          <svg
            viewBox="0 0 540 190"
            style={{ width: '100%', height: 'auto', display: 'block' }}
            role="img"
            aria-label="Platform revenue and tenant growth"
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
                    {b.month}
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
            <h2 className="adm-card-title">Subscription by Plan</h2>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <svg
              width="144"
              height="144"
              viewBox="0 0 160 160"
              aria-label="Subscription by plan breakdown"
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
                248
              </text>
              <text x="80" y="95" textAnchor="middle" fontSize="11.5" fill="#5b706b">
                Tenants
              </text>
            </svg>
            <div className="adm-list-stack" style={{ flex: 1, minWidth: '140px' }}>
              <div className="adm-list-row">
                <span>Enterprise</span>
                <strong>37 (14.9%)</strong>
              </div>
              <div className="adm-list-row">
                <span>Professional</span>
                <strong>79 (31.9%)</strong>
              </div>
              <div className="adm-list-row">
                <span>Business</span>
                <strong>96 (38.7%)</strong>
              </div>
              <div className="adm-list-row">
                <span>Starter</span>
                <strong>36 (14.5%)</strong>
              </div>
            </div>
          </div>
        </article>

        <article className="adm-card">
          <div className="adm-card-head">
            <h2 className="adm-card-title">System Health</h2>
            <span className="adm-badge adm-badge-success">● All Operational</span>
          </div>
          <div className="adm-list-stack">
            <div className="adm-list-row">
              <span>Application Server</span>
              <span className="adm-badge adm-badge-success">99.98%</span>
            </div>
            <div className="adm-list-row">
              <span>Database</span>
              <span className="adm-badge adm-badge-success">99.97%</span>
            </div>
            <div className="adm-list-row">
              <span>File Storage</span>
              <span className="adm-badge adm-badge-success">99.99%</span>
            </div>
            <div className="adm-list-row">
              <span>API &amp; Integrations</span>
              <span className="adm-badge adm-badge-success">99.95%</span>
            </div>
          </div>
        </article>
      </section>

      {/* Bottom Row: Recent Tenants, Platform Usage, Operational Alerts */}
      <section className="adm-bot-grid">
        <article className="adm-card">
          <div className="adm-card-head">
            <h2 className="adm-card-title">Recent Tenants</h2>
            <Link href="/admin/tenants" className="adm-row-btn">
              View All Tenants →
            </Link>
          </div>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Tenant</th>
                  <th>Plan</th>
                  <th>Users</th>
                  <th>Modules</th>
                  <th>Status</th>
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
                      <span className="adm-badge adm-badge-info">{t.plan}</span>
                    </td>
                    <td>{t.users}</td>
                    <td>{t.modules}</td>
                    <td>
                      <span className="adm-badge adm-badge-success">{t.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <article className="adm-card">
          <div className="adm-card-head">
            <h2 className="adm-card-title">Platform Usage</h2>
            <span className="adm-list-sub">Current Period</span>
          </div>
          <div className="adm-list-stack">
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
                <span>Storage</span>
                <strong>1.92 TB / 3.00 TB (64%)</strong>
              </div>
              <div className="adm-usage-track">
                <div className="adm-usage-fill" style={{ width: '64%' }} />
              </div>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
                <span>API Requests</span>
                <strong>4.28 M / 5.00 M (86%)</strong>
              </div>
              <div className="adm-usage-track">
                <div className="adm-usage-fill" style={{ width: '86%' }} />
              </div>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
                <span>Active Users</span>
                <strong>6,420 / 8,000 (80%)</strong>
              </div>
              <div className="adm-usage-track">
                <div className="adm-usage-fill" style={{ width: '80%' }} />
              </div>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
                <span>File Uploads</span>
                <strong>128,430 / 200,000 (64%)</strong>
              </div>
              <div className="adm-usage-track">
                <div className="adm-usage-fill" style={{ width: '64%' }} />
              </div>
            </div>
          </div>
        </article>

        <article className="adm-card">
          <div className="adm-card-head">
            <h2 className="adm-card-title">Operational Alerts</h2>
          </div>
          <div className="adm-list-stack">
            <div className="adm-list-row">
              <div>
                <div className="adm-list-title">High API usage (88% of limit)</div>
                <div className="adm-list-sub">2 tenants • 10 min ago</div>
              </div>
              <span className="adm-badge adm-badge-danger">High</span>
            </div>
            <div className="adm-list-row">
              <div>
                <div className="adm-list-title">Payment due soon</div>
                <div className="adm-list-sub">5 tenants • 1 hour ago</div>
              </div>
              <span className="adm-badge adm-badge-warning">Billing</span>
            </div>
            <div className="adm-list-row">
              <div>
                <div className="adm-list-title">New tenant signup</div>
                <div className="adm-list-sub">ABC Manufacturing Ltd. • 2 hours ago</div>
              </div>
              <span className="adm-badge adm-badge-info">Info</span>
            </div>
          </div>
        </article>
      </section>

      <section className="adm-card" aria-label="Recent Platform Events">
        <div className="adm-card-head">
          <h2 className="adm-card-title">Recent Platform Events</h2>
          <Link href="/admin/tenants" className="adm-row-btn">
            View All Logs →
          </Link>
        </div>
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Event</th>
                <th>Details</th>
                <th>Initiated By</th>
              </tr>
            </thead>
            <tbody>
              {PLATFORM_EVENTS.map((ev) => (
                <tr key={ev.time}>
                  <td>{ev.time}</td>
                  <td>
                    <strong>{ev.event}</strong>
                  </td>
                  <td>{ev.details}</td>
                  <td>
                    <span className="adm-badge adm-badge-neutral">{ev.by}</span>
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
