'use client';

import { useState } from 'react';
import {
  BarChartIcon,
  BoxIcon,
  CartIcon,
  ChevronDownIcon,
  CoinsIcon,
  NirvorLogoMark,
  UsersIcon,
} from './icons';

type PreviewTab = 'dashboard' | 'sales' | 'inventory' | 'accounting';

const TAB_METRICS: Record<
  PreviewTab,
  {
    subtitle: string;
    kpis: {
      label: string;
      value: string;
      delta?: string;
      tone: 'green' | 'purple' | 'amber' | 'rose';
    }[];
  }
> = {
  dashboard: {
    subtitle: "Here's your business overview for today.",
    kpis: [
      { label: 'Total Sales', value: 'BDT 12,46,000', delta: '+12.5%', tone: 'green' },
      { label: 'Total Purchase', value: 'BDT 8,20,500', delta: '+4.1%', tone: 'purple' },
      { label: 'Receivable', value: 'BDT 6,40,000', tone: 'amber' },
      { label: 'Payable', value: 'BDT 4,28,000', tone: 'rose' },
    ],
  },
  sales: {
    subtitle: 'Live sales orders & channel performance.',
    kpis: [
      { label: 'Monthly Orders', value: '142 Orders', delta: '+18.2%', tone: 'green' },
      { label: 'POS Checkout', value: 'BDT 5,23,320', delta: '+9.4%', tone: 'purple' },
      { label: 'Open Quotes', value: 'BDT 9,10,000', tone: 'amber' },
      { label: 'Collected Today', value: 'BDT 2,85,000', tone: 'rose' },
    ],
  },
  inventory: {
    subtitle: 'Multi-warehouse stock & reorder alerts.',
    kpis: [
      { label: 'Total Products', value: '1,248 SKUs', delta: '+8.4%', tone: 'green' },
      { label: 'Stock Value', value: 'BDT 24,75,000', delta: '+2.8%', tone: 'purple' },
      { label: 'Low Stock', value: '28 Items', tone: 'amber' },
      { label: 'In Transit', value: '480 Units', tone: 'rose' },
    ],
  },
  accounting: {
    subtitle: 'Cash position, profit & Bangladesh VAT.',
    kpis: [
      { label: 'Cash & Bank', value: 'BDT 1,42,80,000', delta: '+11.8%', tone: 'green' },
      { label: 'Net Profit', value: 'BDT 56,90,000', delta: '+19.2%', tone: 'purple' },
      { label: 'VAT Payable', value: 'BDT 1,86,750', tone: 'amber' },
      { label: 'Pending Bills', value: 'BDT 4,21,000', tone: 'rose' },
    ],
  },
};

const TREND_POINTS = [
  { month: 'Jan', x: 16, y: 68, amount: 'BDT 9,20,000' },
  { month: 'Feb', x: 54, y: 54, amount: 'BDT 11,40,000' },
  { month: 'Mar', x: 92, y: 58, amount: 'BDT 10,85,000' },
  { month: 'Apr', x: 130, y: 40, amount: 'BDT 13,90,000' },
  { month: 'May', x: 168, y: 31, amount: 'BDT 16,45,000' },
  { month: 'Jun', x: 206, y: 37, amount: 'BDT 15,10,000' },
];

export function HeroDashboardPreview() {
  const [activeTab, setActiveTab] = useState<PreviewTab>('dashboard');
  const [hoveredMonth, setHoveredMonth] = useState<number>(4); // May by default
  const metrics = TAB_METRICS[activeTab];
  const activePoint = TREND_POINTS[hoveredMonth] ?? {
    month: 'May',
    x: 168,
    y: 31,
    amount: 'BDT 16,45,000',
  };

  const sidebarItems: {
    id: PreviewTab | 'projects' | 'reports' | 'settings';
    label: string;
    clickable: boolean;
  }[] = [
    { id: 'dashboard', label: 'Dashboard', clickable: true },
    { id: 'sales', label: 'Sales', clickable: true },
    { id: 'inventory', label: 'Inventory', clickable: true },
    { id: 'accounting', label: 'Accounting', clickable: true },
    { id: 'projects', label: 'HR & Payroll', clickable: false },
    { id: 'reports', label: 'Projects', clickable: false },
    { id: 'settings', label: 'Reports', clickable: false },
  ];

  return (
    <section className="hero-mockup-stage" aria-label="Interactive Nirvor ERP dashboard preview">
      <div className="hero-mockup-layer layer-back" aria-hidden="true" />
      <div className="hero-mockup-layer layer-mid" aria-hidden="true" />

      <div className="hero-mockup-card">
        {/* Mini Sidebar */}
        <div className="mockup-sidebar">
          <div className="mockup-brand">
            <NirvorLogoMark className="mockup-brand-icon" />
            <span>Nirvor ERP</span>
          </div>
          <div className="mockup-nav" role="tablist" aria-label="Dashboard preview modules">
            {sidebarItems.map((item) => {
              const isActive = item.id === activeTab;
              if (!item.clickable) {
                return (
                  <span key={item.id} className="mockup-nav-item muted">
                    <span className="mockup-dot" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                );
              }
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`mockup-nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => setActiveTab(item.id as PreviewTab)}
                >
                  <span className="mockup-dot" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mini Workspace Main */}
        <div className="mockup-main">
          <div className="mockup-header">
            <div>
              <p className="mockup-greeting">
                Good Morning, Ahmed <span aria-hidden="true">👋</span>
              </p>
              <p className="mockup-sub">{metrics.subtitle}</p>
            </div>
            <div className="mockup-header-right">
              <span className="mockup-org-pill">
                ABC Trading Ltd. <ChevronDownIcon className="icon-xs" />
              </span>
              <span className="mockup-avatar" aria-hidden="true">
                AR
              </span>
            </div>
          </div>

          {/* 4 KPI Cards */}
          <div className="mockup-kpi-grid" key={activeTab}>
            {metrics.kpis.map((kpi, idx) => (
              <div key={kpi.label} className={`mockup-kpi tone-${kpi.tone}`}>
                <div className="mockup-kpi-icon">
                  {idx === 0 && <BarChartIcon className="icon-xs" />}
                  {idx === 1 && <CartIcon className="icon-xs" />}
                  {idx === 2 && <CoinsIcon className="icon-xs" />}
                  {idx === 3 && <BoxIcon className="icon-xs" />}
                </div>
                <span className="mockup-kpi-label">{kpi.label}</span>
                <strong className="mockup-kpi-value">{kpi.value}</strong>
                {kpi.delta ? <span className="mockup-kpi-delta">▲ {kpi.delta}</span> : null}
              </div>
            ))}
          </div>

          {/* Bottom Charts Row */}
          <div className="mockup-charts-row">
            <div className="mockup-chart-card">
              <div className="mockup-chart-head">
                <span>Sales Trend</span>
                <span className="mockup-chart-unit">BDT</span>
              </div>
              <div className="mockup-line-wrap">
                <div
                  className="mockup-tooltip"
                  style={{
                    left: `${Math.min(Math.max((activePoint.x / 220) * 100, 18), 76)}%`,
                  }}
                >
                  <span>{activePoint.month}</span>
                  <strong>{activePoint.amount}</strong>
                </div>
                <svg
                  viewBox="0 0 220 88"
                  className="mockup-svg-chart"
                  role="img"
                  aria-label="Sales trend chart"
                >
                  <defs>
                    <linearGradient id="trendArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10B981" stopOpacity="0.32" />
                      <stop offset="100%" stopColor="#10B981" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M16 68 C35 60, 42 54, 54 54 C70 54, 78 59, 92 58 C108 57, 118 44, 130 40 C145 35, 155 31, 168 31 C182 31, 194 35, 206 37 L206 82 L16 82 Z"
                    fill="url(#trendArea)"
                  />
                  <path
                    d="M16 68 C35 60, 42 54, 54 54 C70 54, 78 59, 92 58 C108 57, 118 44, 130 40 C145 35, 155 31, 168 31 C182 31, 194 35, 206 37"
                    fill="none"
                    stroke="#0D9468"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  {TREND_POINTS.map((pt, index) => (
                    <g key={pt.month}>
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={index === hoveredMonth ? 4.5 : 2.8}
                        fill={index === hoveredMonth ? '#065F46' : '#10B981'}
                        stroke="#FFFFFF"
                        strokeWidth="1.5"
                        className="chart-point"
                      />
                      <text x={pt.x} y="86" textAnchor="middle" className="chart-axis-text">
                        {pt.month}
                      </text>
                    </g>
                  ))}
                </svg>
                <div className="chart-month-triggers">
                  {TREND_POINTS.map((pt, index) => (
                    <button
                      key={pt.month}
                      type="button"
                      className={`chart-month-btn ${index === hoveredMonth ? 'is-active' : ''}`}
                      aria-label={`${pt.month}: ${pt.amount}`}
                      onMouseEnter={() => setHoveredMonth(index)}
                      onFocus={() => setHoveredMonth(index)}
                      onClick={() => setHoveredMonth(index)}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="mockup-chart-card">
              <div className="mockup-chart-head">
                <span>Sales by Channel</span>
                <UsersIcon className="icon-xs muted-icon" />
              </div>
              <div className="mockup-donut-wrap">
                <svg viewBox="0 0 80 80" className="mockup-donut" aria-hidden="true">
                  <circle cx="40" cy="40" r="26" fill="none" stroke="#E2F2EB" strokeWidth="13" />
                  <circle
                    cx="40"
                    cy="40"
                    r="26"
                    fill="none"
                    stroke="#08735E"
                    strokeWidth="13"
                    strokeDasharray="69 95"
                    strokeDashoffset="0"
                  />
                  <circle
                    cx="40"
                    cy="40"
                    r="26"
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="13"
                    strokeDasharray="46 118"
                    strokeDashoffset="-69"
                  />
                  <circle
                    cx="40"
                    cy="40"
                    r="26"
                    fill="none"
                    stroke="#6EE7B7"
                    strokeWidth="13"
                    strokeDasharray="32 132"
                    strokeDashoffset="-115"
                  />
                </svg>
                <ul className="mockup-legend">
                  <li>
                    <span className="dot d1" /> POS <strong>42%</strong>
                  </li>
                  <li>
                    <span className="dot d2" /> Online <strong>28%</strong>
                  </li>
                  <li>
                    <span className="dot d3" /> Wholesale <strong>20%</strong>
                  </li>
                  <li>
                    <span className="dot d4" /> Others <strong>10%</strong>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
