'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ErpShell } from './erp-shell';

interface RevenuePoint {
  month: string;
  label: string;
  amount: string;
  y: number;
}

const REVENUE_6M: RevenuePoint[] = [
  { month: 'Jun', label: 'Jun 2026', amount: 'BDT 5,20,000', y: 145 },
  { month: 'Jul', label: 'Jul 2026', amount: 'BDT 7,80,000', y: 112 },
  { month: 'Aug', label: 'Aug 2026', amount: 'BDT 9,60,000', y: 90 },
  { month: 'Sep', label: 'Sep 2026', amount: 'BDT 7,40,000', y: 116 },
  { month: 'Oct', label: 'Oct 2026', amount: 'BDT 10,80,000', y: 72 },
  { month: 'Nov', label: 'Nov 2026', amount: 'BDT 12,46,000', y: 46 },
];

const REVENUE_12M: RevenuePoint[] = [
  { month: 'Jan', label: 'Jan 2026', amount: 'BDT 4,80,000', y: 150 },
  { month: 'Mar', label: 'Mar 2026', amount: 'BDT 6,40,000', y: 128 },
  { month: 'May', label: 'May 2026', amount: 'BDT 7,90,000', y: 108 },
  { month: 'Jul', label: 'Jul 2026', amount: 'BDT 8,60,000', y: 96 },
  { month: 'Sep', label: 'Sep 2026', amount: 'BDT 10,10,000', y: 78 },
  { month: 'Nov', label: 'Nov 2026', amount: 'BDT 12,46,000', y: 46 },
];

interface ApprovalItem {
  id: string;
  title: string;
  code: string;
  value: string;
  status: 'Awaiting' | 'Pending' | 'Approved' | 'Rejected';
}

const INITIAL_APPROVALS: ApprovalItem[] = [
  {
    id: 'a1',
    title: 'Purchase Request',
    code: 'PR-2026-1184',
    value: 'BDT 3,50,000',
    status: 'Awaiting',
  },
  {
    id: 'a2',
    title: 'Leave Request',
    code: 'LEAVE-0942',
    value: 'Nov 30 - Dec 02',
    status: 'Pending',
  },
  { id: 'a3', title: 'Expense Claim', code: 'EXP-0716', value: 'BDT 12,500', status: 'Pending' },
  { id: 'a4', title: 'Item Requisition', code: 'REQ-2033', value: '50 Units', status: 'Awaiting' },
];

const RECENT_ACTIVITY = [
  {
    id: 'r1',
    title: 'New sales invoice created',
    meta: 'INV-2026-0346 • BDT 1,25,000',
    time: '10:24 AM',
  },
  {
    id: 'r2',
    title: 'New employee added',
    meta: 'Tanvir Hasan • Sales Executive',
    time: '09:58 AM',
  },
  { id: 'r3', title: 'Stock updated', meta: 'Laptop (LP-014) • +10 Units', time: '09:32 AM' },
  {
    id: 'r4',
    title: 'Purchase order approved',
    meta: 'PO-2026-0768 • BDT 2,80,000',
    time: 'Yesterday',
  },
];

export default function ErpOverviewPage() {
  const [range, setRange] = useState<'6m' | '12m'>('6m');
  const [selectedIndex, setSelectedIndex] = useState(5);
  const [quickOpen, setQuickOpen] = useState(false);
  const [approvals, setApprovals] = useState<ApprovalItem[]>(INITIAL_APPROVALS);
  const [toast, setToast] = useState<string | null>(null);

  const series = range === '6m' ? REVENUE_6M : REVENUE_12M;
  const fallbackPoint: RevenuePoint = {
    month: 'Nov',
    label: 'Nov 2026',
    amount: 'BDT 12,46,000',
    y: 46,
  };
  const activePoint = series[selectedIndex] ?? series[series.length - 1] ?? fallbackPoint;
  const xCoords = [44, 136, 228, 320, 412, 504];

  const linePath = series
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${xCoords[idx] ?? 44} ${pt.y}`)
    .join(' ');
  const areaPath = `${linePath} L ${xCoords[series.length - 1] ?? 504} 176 L ${xCoords[0] ?? 44} 176 Z`;

  const handleApproval = (id: string, code: string, decision: 'Approved' | 'Rejected') => {
    setApprovals((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: decision } : item)),
    );
    setToast(`${decision} ${code}`);
    setTimeout(() => setToast(null), 2600);
  };

  return (
    <ErpShell>
      <div className="erp-page-header">
        <div>
          <h1 className="erp-page-title">Good Morning, Ahmed</h1>
          <p className="erp-page-sub">
            Here&apos;s what&apos;s happening at ABC Trading Ltd. today.
          </p>
        </div>

        <div className="erp-header-actions">
          <select className="erp-select" aria-label="Dashboard date">
            <option>Nov 30, 2026</option>
            <option>Nov 29, 2026</option>
            <option>This Month</option>
          </select>

          <button
            type="button"
            className="erp-btn erp-btn-primary"
            onClick={() => setQuickOpen((prev) => !prev)}
          >
            + Quick Actions
          </button>

          {quickOpen ? (
            <div className="erp-notif-popover" role="menu" aria-label="Quick actions">
              <div className="erp-notif-title">
                <span>Quick Actions</span>
                <button
                  type="button"
                  className="erp-row-trigger"
                  onClick={() => setQuickOpen(false)}
                >
                  Close
                </button>
              </div>
              <div className="erp-list-stack">
                <Link href="/erp/sales" className="erp-btn erp-btn-sm">
                  + Create Sales Order
                </Link>
                <Link href="/erp/pos" className="erp-btn erp-btn-sm">
                  Open Point of Sale
                </Link>
                <Link href="/erp/crm" className="erp-btn erp-btn-sm">
                  + Add CRM Lead
                </Link>
                <Link href="/erp/inventory" className="erp-btn erp-btn-sm">
                  + Add Inventory Product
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
            <div className="erp-kpi-label">Total Sales</div>
            <div className="erp-kpi-value">BDT 12,46,000</div>
            <div className="erp-kpi-trend">
              ↑ +12.5% <span>vs. last month</span>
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
            <div className="erp-kpi-label">Total Purchase</div>
            <div className="erp-kpi-value">BDT 8,20,500</div>
            <div className="erp-kpi-trend">
              ↑ +4.1% <span>vs. last month</span>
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
            <div className="erp-kpi-label">Inventory Value</div>
            <div className="erp-kpi-value">BDT 24,75,000</div>
            <div className="erp-kpi-trend">
              ↑ +2.8% <span>vs. last month</span>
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
            <div className="erp-kpi-label">Active Employees</div>
            <div className="erp-kpi-value">48</div>
            <div className="erp-kpi-trend">
              ↑ +2 <span>new this month</span>
            </div>
          </div>
        </article>
      </section>

      {/* Revenue Overview + Stock Status */}
      <section className="erp-overview-mid">
        <article className="erp-card">
          <div className="erp-card-head">
            <div>
              <h2 className="erp-card-title">Revenue Overview</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
                <strong style={{ fontSize: '22px' }}>
                  {range === '6m' ? 'BDT 72,40,000' : 'BDT 1,38,60,000'}
                </strong>
                <span className="erp-badge erp-badge-success">↑ +18.2%</span>
              </div>
              <div className="erp-list-sub">
                Selected: <strong>{activePoint.label}</strong> — {activePoint.amount}
              </div>
            </div>

            <select
              className="erp-select"
              value={range}
              onChange={(e) => {
                setRange(e.target.value === '12m' ? '12m' : '6m');
                setSelectedIndex(5);
              }}
              aria-label="Revenue timeframe"
            >
              <option value="6m">Last 6 Months</option>
              <option value="12m">Last 12 Months</option>
            </select>
          </div>

          <div className="erp-chart-wrap">
            <svg
              viewBox="0 0 540 205"
              className="erp-chart-svg"
              role="img"
              aria-label="Revenue trend chart"
            >
              <defs>
                <linearGradient id="erpRevGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0ea469" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#0ea469" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              {[50, 90, 130, 170].map((gy) => (
                <line
                  key={gy}
                  x1="36"
                  y1={gy}
                  x2="520"
                  y2={gy}
                  stroke="#e9f0ed"
                  strokeDasharray="4 4"
                />
              ))}
              <text x="6" y="54" fill="#6d817c" fontSize="11">
                8.0M
              </text>
              <text x="6" y="94" fill="#6d817c" fontSize="11">
                6.0M
              </text>
              <text x="6" y="134" fill="#6d817c" fontSize="11">
                4.0M
              </text>
              <text x="6" y="174" fill="#6d817c" fontSize="11">
                2.0M
              </text>

              <path d={areaPath} fill="url(#erpRevGrad)" />
              <path
                d={linePath}
                fill="none"
                stroke="#0a8f5b"
                strokeWidth="3"
                strokeLinecap="round"
              />

              {series.map((pt, idx) => {
                const cx = xCoords[idx];
                const isSelected = idx === selectedIndex;
                return (
                  <g key={pt.month}>
                    <circle
                      cx={cx}
                      cy={pt.y}
                      r={isSelected ? 6 : 4.5}
                      fill={isSelected ? '#04382c' : '#ffffff'}
                      stroke="#0a8f5b"
                      strokeWidth="2.5"
                    />
                    <text
                      x={cx}
                      y="196"
                      textAnchor="middle"
                      fill="#5b706b"
                      fontSize="11.5"
                      fontWeight={isSelected ? 700 : 500}
                    >
                      {pt.month}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '8px' }}>
            {series.map((pt, idx) => (
              <button
                key={pt.month}
                type="button"
                className={`erp-btn erp-btn-sm ${idx === selectedIndex ? 'erp-btn-primary' : ''}`}
                onClick={() => setSelectedIndex(idx)}
              >
                {pt.month}: {pt.amount.replace('BDT ', '৳')}
              </button>
            ))}
          </div>
        </article>

        <article className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Stock Status</h2>
            <Link href="/erp/inventory" className="erp-row-trigger">
              Inventory →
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
                stroke="#0a8f5b"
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
                1,248
              </text>
              <text x="80" y="95" textAnchor="middle" fontSize="11.5" fill="#5b706b">
                Total Items
              </text>
            </svg>

            <div className="erp-donut-legend">
              <div className="erp-legend-row">
                <div className="erp-legend-left">
                  <span className="erp-legend-dot" style={{ background: '#0a8f5b' }} />
                  <div>
                    <div className="erp-list-title">In Stock</div>
                    <div className="erp-list-sub">(898 items)</div>
                  </div>
                </div>
                <strong>72%</strong>
              </div>

              <div className="erp-legend-row">
                <div className="erp-legend-left">
                  <span className="erp-legend-dot" style={{ background: '#f5b82e' }} />
                  <div>
                    <div className="erp-list-title">Low Stock</div>
                    <div className="erp-list-sub">(224 items)</div>
                  </div>
                </div>
                <strong>18%</strong>
              </div>

              <div className="erp-legend-row">
                <div className="erp-legend-left">
                  <span className="erp-legend-dot" style={{ background: '#f497a9' }} />
                  <div>
                    <div className="erp-list-title">Out of Stock</div>
                    <div className="erp-list-sub">(126 items)</div>
                  </div>
                </div>
                <strong>10%</strong>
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
              Pending Approvals (
              {approvals.filter((a) => a.status === 'Awaiting' || a.status === 'Pending').length})
            </h2>
            <Link href="/erp/sales" className="erp-row-trigger">
              View All →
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
                    <div className="erp-list-title">{item.title}</div>
                    <div className="erp-list-sub">
                      {item.code} • {item.value}
                    </div>
                  </div>
                </div>
                {item.status === 'Approved' ? (
                  <span className="erp-badge erp-badge-success">Approved</span>
                ) : item.status === 'Rejected' ? (
                  <span className="erp-badge erp-badge-danger">Rejected</span>
                ) : (
                  <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                    <button
                      type="button"
                      className="erp-btn erp-btn-sm erp-btn-primary"
                      onClick={() => handleApproval(item.id, item.code, 'Approved')}
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      className="erp-btn erp-btn-sm erp-btn-danger"
                      onClick={() => handleApproval(item.id, item.code, 'Rejected')}
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </article>

        <article className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Recent Activity</h2>
            <Link href="/erp/sales" className="erp-row-trigger">
              View All →
            </Link>
          </div>

          <div className="erp-list-stack">
            {RECENT_ACTIVITY.map((act) => (
              <div key={act.id} className="erp-list-row">
                <div>
                  <div className="erp-list-title">{act.title}</div>
                  <div className="erp-list-sub">{act.meta}</div>
                </div>
                <span className="erp-list-sub">{act.time}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Business Insights</h2>
          </div>

          <div className="erp-list-stack">
            <div className="erp-insight-item">
              <span className="erp-badge erp-badge-success">↑</span>
              <div>
                <div className="erp-list-title">Sales are up by 12.5%</div>
                <div className="erp-list-sub">Compared to last month. Keep the momentum!</div>
              </div>
            </div>

            <div className="erp-insight-item">
              <span className="erp-badge erp-badge-warning">!</span>
              <div>
                <div className="erp-list-title">224 items are running low</div>
                <div className="erp-list-sub">Consider restocking soon to avoid disruption.</div>
              </div>
            </div>

            <div className="erp-insight-item">
              <span className="erp-badge erp-badge-info">৳</span>
              <div>
                <div className="erp-list-title">Collection outstanding: BDT 4,28,000</div>
                <div className="erp-list-sub">Follow up with 8 overdue customers.</div>
              </div>
            </div>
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
