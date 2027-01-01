'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ErpShell } from '../erp-shell';
import '../erp.css';
import '../erp-modules.css';

type TrendGranularity = 'Monthly' | 'Quarterly' | 'Yearly';

const BRANCH_ROWS = [
  {
    branch: 'Head Office (Dhaka)',
    revenue: 'BDT 68,20,000',
    expense: 'BDT 49,20,000',
    profit: 'BDT 19,00,000',
    margin: '27.9%',
  },
  {
    branch: 'Chattogram Branch',
    revenue: 'BDT 24,50,000',
    expense: 'BDT 18,60,000',
    profit: 'BDT 5,90,000',
    margin: '24.1%',
  },
  {
    branch: 'Sylhet Branch',
    revenue: 'BDT 12,80,000',
    expense: 'BDT 9,60,000',
    profit: 'BDT 3,20,000',
    margin: '25.0%',
  },
  {
    branch: 'Khulna Branch',
    revenue: 'BDT 11,20,000',
    expense: 'BDT 8,55,000',
    profit: 'BDT 2,65,000',
    margin: '23.7%',
  },
  {
    branch: 'Rajshahi Branch',
    revenue: 'BDT 7,30,000',
    expense: 'BDT 5,80,000',
    profit: 'BDT 1,50,000',
    margin: '20.5%',
  },
];

const TOP_PRODUCTS = [
  { name: 'Laptop 15.6" (i5, 16GB)', qty: 120, sales: 'BDT 95,40,000' },
  { name: 'Headphone (Bluetooth)', qty: 320, sales: 'BDT 15,84,000' },
  { name: 'Wireless Mouse', qty: 650, sales: 'BDT 8,12,500' },
  { name: 'Keyboard (Mechanical)', qty: 280, sales: 'BDT 8,96,000' },
  { name: 'Monitor 24" FHD', qty: 110, sales: 'BDT 7,70,000' },
];

const REPORT_CATEGORIES = [
  { id: 'overview', title: 'Overview', desc: 'Key metrics and performance' },
  {
    id: 'financial',
    title: 'Financial Reports',
    desc: 'Profit & loss, balance sheet, cash flow',
  },
  {
    id: 'sales',
    title: 'Sales Reports',
    desc: 'Sales, orders, customers, and trends',
  },
  {
    id: 'inventory',
    title: 'Inventory Reports',
    desc: 'Stock, movement, and valuation',
  },
  {
    id: 'purchase',
    title: 'Purchase Reports',
    desc: 'Purchase, supplier, and cost analysis',
  },
  {
    id: 'hr',
    title: 'HR & Payroll Reports',
    desc: 'Attendance, salary, and payroll summary',
  },
];

const TREND_SERIES: Record<TrendGranularity, { label: string; rev: number; exp: number }[]> = {
  Monthly: [
    { label: 'Jun', rev: 68, exp: 48 },
    { label: 'Jul', rev: 74, exp: 52 },
    { label: 'Aug', rev: 82, exp: 56 },
    { label: 'Sep', rev: 86, exp: 59 },
    { label: 'Oct', rev: 94, exp: 64 },
    { label: 'Nov', rev: 108, exp: 72 },
  ],
  Quarterly: [
    { label: 'Q1', rev: 64, exp: 44 },
    { label: 'Q2', rev: 78, exp: 54 },
    { label: 'Q3', rev: 88, exp: 60 },
    { label: 'Q4', rev: 106, exp: 70 },
  ],
  Yearly: [
    { label: '2023', rev: 58, exp: 42 },
    { label: '2024', rev: 76, exp: 52 },
    { label: '2025', rev: 92, exp: 63 },
    { label: '2026', rev: 110, exp: 72 },
  ],
};

export default function AnalyticsPage() {
  const [branchFilter, setBranchFilter] = useState('All Branches');
  const [granularity, setGranularity] = useState<TrendGranularity>('Monthly');
  const [activeCategory, setActiveCategory] = useState('overview');
  const [toastMsg, setToastMsg] = useState('');

  const bars = TREND_SERIES[granularity];
  const visibleBranches =
    branchFilter === 'All Branches'
      ? BRANCH_ROWS
      : BRANCH_ROWS.filter((r) => r.branch === branchFilter);

  return (
    <ErpShell searchPlaceholder="Search anything... (e.g., sales report, inventory, profit, employee)">
      <nav className="erp-breadcrumb" aria-label="Breadcrumb">
        <Link href="/erp">Reports &amp; Analytics</Link>
        <span aria-hidden="true">&gt;</span>
        <span>Reports Overview</span>
      </nav>

      <header className="erp-page-head">
        <div>
          <h1 className="erp-page-title">Reports &amp; Analytics</h1>
          <p className="erp-page-sub">
            Insightful reports, real-time performance and data-driven decisions.
          </p>
        </div>
        <div className="erp-page-actions">
          <select
            className="erp-select"
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            aria-label="Filter by branch"
          >
            <option value="All Branches">All Branches</option>
            {BRANCH_ROWS.map((b) => (
              <option key={b.branch} value={b.branch}>
                {b.branch}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="erp-btn erp-btn-primary"
            onClick={() =>
              setToastMsg(`Exported ${activeCategory} analytics report (${branchFilter}).`)
            }
          >
            Export Report
          </button>
        </div>
      </header>

      {toastMsg && (
        <div className="erp-toast-banner" role="status">
          <span>{toastMsg}</span>
          <button type="button" className="erp-btn erp-btn-sm" onClick={() => setToastMsg('')}>
            Dismiss
          </button>
        </div>
      )}

      {/* 5 KPIs */}
      <section className="erp-kpi-grid-5" aria-label="Analytics metrics">
        <div className="erp-kpi-card">
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Total Revenue</div>
            <div className="erp-kpi-value">BDT 1,24,50,000</div>
            <div className="erp-kpi-trend">↑ +18.7%</div>
          </div>
        </div>
        <div className="erp-kpi-card">
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Total Sales</div>
            <div className="erp-kpi-value">BDT 1,08,20,000</div>
            <div className="erp-kpi-trend">↑ +16.9%</div>
          </div>
        </div>
        <div className="erp-kpi-card">
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Total Purchase</div>
            <div className="erp-kpi-value">BDT 76,80,000</div>
            <div className="erp-kpi-trend">↑ +11.4%</div>
          </div>
        </div>
        <div className="erp-kpi-card">
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Gross Profit</div>
            <div className="erp-kpi-value">BDT 47,70,000</div>
            <div className="erp-kpi-trend">↑ +22.6%</div>
          </div>
        </div>
        <div className="erp-kpi-card">
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Net Profit</div>
            <div className="erp-kpi-value">BDT 28,45,000</div>
            <div className="erp-kpi-trend">↑ +20.8%</div>
          </div>
        </div>
      </section>

      <div className="erp-mod-grid-main">
        <div className="erp-mod-stack">
          {/* Trend + Sales by Category */}
          <div className="erp-finance-charts">
            <div className="erp-card">
              <div className="erp-card-head">
                <h2 className="erp-card-title">Revenue, Expense &amp; Profit Trend</h2>
                <div className="erp-subtabs">
                  {(['Monthly', 'Quarterly', 'Yearly'] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      className={`erp-btn erp-btn-sm ${granularity === g ? 'erp-btn-primary' : ''}`}
                      onClick={() => setGranularity(g)}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
              <svg viewBox="0 0 360 155" className="erp-chart-svg" aria-hidden="true">
                {bars.map((bar, idx) => {
                  const spacing = Math.floor(310 / bars.length);
                  const x = 24 + idx * spacing;
                  return (
                    <g key={bar.label}>
                      <rect
                        x={x}
                        y={132 - bar.rev}
                        width="16"
                        height={bar.rev}
                        rx="4"
                        fill="#066d45"
                      />
                      <rect
                        x={x + 20}
                        y={132 - bar.exp}
                        width="16"
                        height={bar.exp}
                        rx="4"
                        fill="#a7f3d0"
                      />
                      <text x={x + 18} y="149" textAnchor="middle" fontSize="10" fill="#5b706b">
                        {bar.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="erp-card">
              <div className="erp-card-head">
                <h2 className="erp-card-title">Sales by Category</h2>
              </div>
              <div className="erp-donut-wrap">
                <svg width="110" height="110" viewBox="0 0 44 44" aria-hidden="true">
                  <circle cx="22" cy="22" r="16" fill="none" stroke="#e2e8f0" strokeWidth="6" />
                  <circle
                    cx="22"
                    cy="22"
                    r="16"
                    fill="none"
                    stroke="#066d45"
                    strokeWidth="6"
                    strokeDasharray="43 57"
                    strokeDashoffset="25"
                  />
                  <circle
                    cx="22"
                    cy="22"
                    r="16"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="6"
                    strokeDasharray="25 75"
                    strokeDashoffset="-18"
                  />
                  <circle
                    cx="22"
                    cy="22"
                    r="16"
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="6"
                    strokeDasharray="11 89"
                    strokeDashoffset="-43"
                  />
                  <text
                    x="22"
                    y="21"
                    textAnchor="middle"
                    fontSize="5.2"
                    fontWeight="800"
                    fill="#112420"
                  >
                    1,08,20,000
                  </text>
                  <text x="22" y="26.5" textAnchor="middle" fontSize="3.8" fill="#5b706b">
                    Total Sales
                  </text>
                </svg>
                <div className="erp-donut-legend">
                  <div className="erp-legend-row">
                    <span>Electronics</span>
                    <strong>42.8%</strong>
                  </div>
                  <div className="erp-legend-row">
                    <span>Furniture</span>
                    <strong>24.6%</strong>
                  </div>
                  <div className="erp-legend-row">
                    <span>Office Supplies</span>
                    <strong>13.7%</strong>
                  </div>
                  <div className="erp-legend-row">
                    <span>Accessories</span>
                    <strong>10.9%</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Row: Branch Performance + Top Selling Products */}
          <div className="erp-analytics-bottom">
            <div className="erp-card">
              <div className="erp-card-head">
                <h2 className="erp-card-title">Branch Performance</h2>
              </div>
              <div className="erp-table-wrap">
                <table className="erp-table">
                  <thead>
                    <tr>
                      <th scope="col">Branch</th>
                      <th scope="col">Revenue</th>
                      <th scope="col">Expense</th>
                      <th scope="col">Net Profit</th>
                      <th scope="col">Margin</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleBranches.map((row) => (
                      <tr key={row.branch}>
                        <td>
                          <strong>{row.branch}</strong>
                        </td>
                        <td>{row.revenue}</td>
                        <td>{row.expense}</td>
                        <td>{row.profit}</td>
                        <td>
                          <span className="erp-badge erp-badge-success">{row.margin}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="erp-card">
              <div className="erp-card-head">
                <h2 className="erp-card-title">Top Selling Products</h2>
              </div>
              <div className="erp-list-stack">
                {TOP_PRODUCTS.map((prod) => (
                  <div key={prod.name} className="erp-list-row">
                    <div>
                      <div className="erp-list-title">{prod.name}</div>
                      <div className="erp-list-sub">{prod.qty} units sold</div>
                    </div>
                    <strong className="erp-tabular">{prod.sales}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Rail: Report Categories + Quick Reports */}
        <aside className="erp-mod-side-stack">
          <div className="erp-card">
            <div className="erp-card-head">
              <h2 className="erp-card-title">Report Categories</h2>
            </div>
            <div className="erp-list-stack">
              {REPORT_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`erp-report-cat-btn ${activeCategory === cat.id ? 'is-active' : ''}`}
                  onClick={() => setActiveCategory(cat.id)}
                >
                  <div>
                    <div className="erp-list-title">{cat.title}</div>
                    <div className="erp-list-sub">{cat.desc}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="erp-card">
            <div className="erp-card-head">
              <h2 className="erp-card-title">Quick Reports</h2>
            </div>
            <div className="erp-quick-actions-grid">
              {[
                'Profit & Loss',
                'Sales Summary',
                'Inventory Status',
                'Purchase Summary',
                'Receivables',
                'Payables',
              ].map((rep) => (
                <button
                  key={rep}
                  type="button"
                  className="erp-quick-action-btn"
                  onClick={() => setToastMsg(`Generated ${rep} PDF preview.`)}
                >
                  {rep}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </ErpShell>
  );
}
