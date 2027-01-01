'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ErpShell } from '../../erp-shell';
import '../../erp-advanced.css';
import '../../erp-stage5-ops.css';

type EcomTab = 'analytics' | 'customers' | 'couriers' | 'returns';

interface CourierConfig {
  id: string;
  name: string;
  coverage: string;
  codFee: string;
  enabled: boolean;
}

const INITIAL_COURIERS: CourierConfig[] = [
  {
    id: 'c1',
    name: 'Steadfast Courier',
    coverage: 'All 64 Districts (BD)',
    codFee: '1% COD',
    enabled: true,
  },
  {
    id: 'c2',
    name: 'Pathao Courier',
    coverage: 'Dhaka, Chattogram, Sylhet + 45',
    codFee: '1% COD',
    enabled: true,
  },
  {
    id: 'c3',
    name: 'RedX Logistics',
    coverage: 'Nationwide Parcel',
    codFee: '1.2% COD',
    enabled: false,
  },
];

export default function EcommerceAnalyticsPage() {
  const [activeTab, setActiveTab] = useState<EcomTab>('analytics');
  const [couriers, setCouriers] = useState<CourierConfig[]>(INITIAL_COURIERS);
  const [returnsList, setReturnsList] = useState([
    {
      id: 'RET-301',
      order: 'ONL-8841',
      customer: 'Mahmudul Hasan',
      reason: 'Size Exchange',
      amount: 'BDT 2,450',
      status: 'Pending',
    },
    {
      id: 'RET-300',
      order: 'ONL-8829',
      customer: 'Farhana Yasmin',
      reason: 'Damaged Box',
      amount: 'BDT 1,850',
      status: 'Refunded',
    },
  ]);

  function handleToggleCourier(id: string) {
    setCouriers((prev) => prev.map((c) => (c.id === id ? { ...c, enabled: !c.enabled } : c)));
  }

  function handleApproveRefund(id: string) {
    setReturnsList((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'Refunded' } : r)));
  }

  return (
    <ErpShell searchPlaceholder="Search online orders, customers, Steadfast, returns...">
      <div className="adv-page">
        <div className="adv-head">
          <div>
            <nav className="adv-breadcrumb" aria-label="Breadcrumb">
              <Link href="/erp">E-commerce</Link>
              <span aria-hidden="true">&gt;</span>
              <span>Analytics &amp; Fulfillment</span>
            </nav>
            <h1 className="adv-title">E-commerce Analytics &amp; BD Fulfillment</h1>
            <p className="adv-subtitle">
              Track storefront conversion funnel, online customers, Steadfast/Pathao/RedX couriers,
              and returns.
            </p>
          </div>
        </div>

        <section className="adv-kpi-grid" aria-label="E-commerce KPIs">
          <div className="adv-kpi-card">
            <div className="adv-kpi-top">Online Revenue (30d)</div>
            <div className="adv-kpi-value">BDT 3,48,880</div>
            <div className="adv-kpi-delta">+22.4% growth</div>
          </div>
          <div className="adv-kpi-card">
            <div className="adv-kpi-top">Conversion Rate</div>
            <div className="adv-kpi-value">3.8%</div>
            <div className="adv-kpi-delta">+0.6% vs last month</div>
          </div>
          <div className="adv-kpi-card">
            <div className="adv-kpi-top">Active Couriers</div>
            <div className="adv-kpi-value">{couriers.filter((c) => c.enabled).length}</div>
            <div className="adv-kpi-delta">Nationwide COD</div>
          </div>
          <div className="adv-kpi-card">
            <div className="adv-kpi-top">Pending Returns</div>
            <div className="adv-kpi-value">
              {returnsList.filter((r) => r.status === 'Pending').length}
            </div>
            <div className="adv-kpi-delta tone-amber">1.8% return rate</div>
          </div>
        </section>

        <div className="adv-tabs-row" role="tablist" aria-label="E-commerce sections">
          {(
            [
              ['analytics', 'Storefront Funnel'],
              ['customers', 'Online Customers'],
              ['couriers', 'Courier & Fulfillment (BD)'],
              ['returns', 'Online Returns & Refunds'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeTab === id}
              className={`adv-tab-btn ${activeTab === id ? 'is-active' : ''}`}
              onClick={() => setActiveTab(id)}
            >
              {label}
            </button>
          ))}
        </div>

        {activeTab === 'analytics' ? (
          <section className="adv-card">
            <h2 className="adv-card-title" style={{ marginBottom: 14 }}>
              Storefront Conversion Funnel (Last 30 Days)
            </h2>
            <div className="s5-funnel-list">
              {[
                { label: 'Store Visits', pct: 100, count: '18,420' },
                { label: 'Added to Cart', pct: 32, count: '5,890' },
                { label: 'Checkout Started', pct: 14, count: '2,580' },
                { label: 'Paid Orders', pct: 8, count: '702' },
              ].map((row) => (
                <div key={row.label} className="s5-funnel-row">
                  <strong>{row.label}</strong>
                  <div className="adv-progress-track">
                    <div className="adv-progress-fill" style={{ width: `${row.pct}%` }} />
                  </div>
                  <span style={{ textAlign: 'right', fontWeight: 700 }}>{row.count}</span>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {activeTab === 'customers' ? (
          <section className="adv-card">
            <h2 className="adv-card-title" style={{ marginBottom: 12 }}>
              Online Customer Directory
            </h2>
            <div className="adv-table-wrap">
              <table className="adv-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>City</th>
                    <th>Orders</th>
                    <th>Lifetime Spend</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Mahmudul Hasan</td>
                    <td>Dhaka (Banani)</td>
                    <td>8</td>
                    <td>BDT 42,800</td>
                  </tr>
                  <tr>
                    <td>Farhana Yasmin</td>
                    <td>Chattogram</td>
                    <td>5</td>
                    <td>BDT 28,400</td>
                  </tr>
                  <tr>
                    <td>Sabbir Ahmed</td>
                    <td>Sylhet</td>
                    <td>4</td>
                    <td>BDT 19,200</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {activeTab === 'couriers' ? (
          <section className="s5-preview-grid">
            {couriers.map((c) => (
              <article key={c.id} className="adv-card" style={{ display: 'grid', gap: 10 }}>
                <div className="adv-card-head" style={{ marginBottom: 0 }}>
                  <h2 className="adv-card-title">{c.name}</h2>
                  <span className={`adv-pill ${c.enabled ? 'adv-pill-green' : 'adv-pill-neutral'}`}>
                    {c.enabled ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
                <p className="adv-card-sub">
                  {c.coverage} &middot; {c.codFee}
                </p>
                <button
                  type="button"
                  className={c.enabled ? 'adv-btn-secondary' : 'adv-btn-primary'}
                  onClick={() => handleToggleCourier(c.id)}
                >
                  {c.enabled ? 'Disable Courier' : 'Enable Courier'}
                </button>
              </article>
            ))}
          </section>
        ) : null}

        {activeTab === 'returns' ? (
          <section className="adv-card">
            <h2 className="adv-card-title" style={{ marginBottom: 12 }}>
              Online Returns &amp; Refunds
            </h2>
            <div className="adv-table-wrap">
              <table className="adv-table">
                <thead>
                  <tr>
                    <th>Return ID</th>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Reason</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {returnsList.map((ret) => (
                    <tr key={ret.id}>
                      <td>
                        <strong>{ret.id}</strong>
                      </td>
                      <td>{ret.order}</td>
                      <td>{ret.customer}</td>
                      <td>{ret.reason}</td>
                      <td>{ret.amount}</td>
                      <td>
                        <span
                          className={`adv-pill ${
                            ret.status === 'Refunded' ? 'adv-pill-green' : 'adv-pill-amber'
                          }`}
                        >
                          {ret.status}
                        </span>
                      </td>
                      <td>
                        {ret.status === 'Pending' ? (
                          <button
                            type="button"
                            className="adv-task-move-btn"
                            onClick={() => handleApproveRefund(ret.id)}
                          >
                            Approve Refund
                          </button>
                        ) : (
                          <span style={{ fontSize: 12, color: 'var(--erp-muted)' }}>Completed</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}
      </div>
    </ErpShell>
  );
}
