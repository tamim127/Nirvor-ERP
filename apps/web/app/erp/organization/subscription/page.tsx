'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ErpShell } from '../../erp-shell';
import '../../erp-org.css';

const ENABLED_MODULES = [
  'Sales & CRM',
  'Purchase',
  'Inventory',
  'Accounting',
  'HR & Payroll',
  'Projects',
  'Reports & Analytics',
  'Manufacturing',
];

const BILLING_HISTORY = [
  { id: 'INV-2026-011', period: 'Nov 30, 2026', amount: 'BDT 7,500', status: 'Paid' },
  { id: 'INV-2026-010', period: 'Oct 30, 2026', amount: 'BDT 7,500', status: 'Paid' },
  { id: 'INV-2026-009', period: 'Sep 30, 2026', amount: 'BDT 7,500', status: 'Paid' },
  { id: 'INV-2026-008', period: 'Aug 30, 2026', amount: 'BDT 7,500', status: 'Paid' },
];

export default function OrganizationSubscriptionPage() {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [currentPlan, setCurrentPlan] = useState<'Starter' | 'Professional' | 'Enterprise'>(
    'Professional',
  );
  const [toast, setToast] = useState<string | null>(null);

  const starterPrice = billingCycle === 'monthly' ? 'BDT 2,500' : 'BDT 2,125';
  const proPrice = billingCycle === 'monthly' ? 'BDT 7,500' : 'BDT 6,375';
  const entPrice = billingCycle === 'monthly' ? 'BDT 15,000' : 'BDT 12,750';

  const switchPlan = (plan: 'Starter' | 'Professional' | 'Enterprise') => {
    setCurrentPlan(plan);
    setToast(`Plan updated to ${plan} (${billingCycle})`);
    setTimeout(() => setToast(null), 2600);
  };

  return (
    <ErpShell searchPlaceholder="Search invoice, user, module, setting...">
      <div className="erp-breadcrumb">
        <Link href="/erp">Organization</Link>
        <span>›</span>
        <span>Subscription &amp; Billing</span>
      </div>

      <div className="erp-page-header">
        <div>
          <h1 className="erp-page-title">Subscription &amp; Billing</h1>
          <p className="erp-page-sub">
            Manage your plan, usage, payments and billing preferences for ABC Trading Ltd.
          </p>
        </div>
      </div>

      {/* Hero + Usage Overview */}
      <div className="erp-sub-top">
        <section className="erp-sub-hero" aria-label="Current subscription plan">
          <div>
            <div style={{ fontSize: '12px', opacity: 0.85 }}>Your Current Plan</div>
            <h2 style={{ margin: '4px 0 10px', fontSize: '26px', fontWeight: 800 }}>
              {currentPlan}
            </h2>
            <div className="erp-tabular" style={{ fontSize: '24px', fontWeight: 800 }}>
              {currentPlan === 'Starter'
                ? starterPrice
                : currentPlan === 'Enterprise'
                  ? entPrice
                  : proPrice}{' '}
              <span style={{ fontSize: '13px', fontWeight: 500, opacity: 0.8 }}>/ month</span>
            </div>
            <span className="erp-badge erp-badge-success" style={{ marginTop: '10px' }}>
              ● Active
            </span>
          </div>

          <div className="erp-kv-list" style={{ color: '#e6f6ef' }}>
            <div className="erp-kv-row">
              <span style={{ color: '#9ed2be' }}>Billing Cycle</span>
              <strong>{billingCycle === 'monthly' ? 'Monthly' : 'Yearly (Save 15%)'}</strong>
            </div>
            <div className="erp-kv-row">
              <span style={{ color: '#9ed2be' }}>Next Billing Date</span>
              <strong>Dec 30, 2026</strong>
            </div>
            <div className="erp-kv-row">
              <span style={{ color: '#9ed2be' }}>Amount</span>
              <strong>
                {currentPlan === 'Starter'
                  ? starterPrice
                  : currentPlan === 'Enterprise'
                    ? entPrice
                    : proPrice}
              </strong>
            </div>
          </div>
        </section>

        <section className="erp-card" aria-label="Plan usage overview">
          <h2 className="erp-card-title">Plan Usage Overview</h2>
          <div className="erp-list-sub" style={{ marginBottom: '12px' }}>
            Your current usage against plan limits.
          </div>
          <div className="erp-list-stack">
            <div>
              <div className="erp-kv-row">
                <span>Users</span>
                <strong>124 / 150</strong>
              </div>
              <div className="erp-usage-track">
                <div className="erp-usage-fill" style={{ width: '82%' }} />
              </div>
            </div>
            <div>
              <div className="erp-kv-row">
                <span>Branches</span>
                <strong>5 / 10</strong>
              </div>
              <div className="erp-usage-track">
                <div className="erp-usage-fill" style={{ width: '50%' }} />
              </div>
            </div>
            <div>
              <div className="erp-kv-row">
                <span>Storage</span>
                <strong>32.4 GB / 100 GB</strong>
              </div>
              <div className="erp-usage-track">
                <div className="erp-usage-fill" style={{ width: '32%' }} />
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Middle 3-col: Enabled Modules, Billing History, Payment Method */}
      <div className="erp-sub-mid">
        <section className="erp-card" aria-label="Enabled modules">
          <h2 className="erp-card-title">Enabled Modules</h2>
          <div className="erp-list-sub" style={{ marginBottom: '10px' }}>
            Modules included in your current plan.
          </div>
          <div className="erp-modules-grid">
            {ENABLED_MODULES.map((mod) => (
              <div key={mod} className="erp-module-pill">
                <span>{mod}</span>
                <span>✓</span>
              </div>
            ))}
          </div>
        </section>

        <section className="erp-card" aria-label="Billing history">
          <div className="erp-card-head">
            <div>
              <h2 className="erp-card-title">Billing History</h2>
              <div className="erp-list-sub">Your past invoices and payments.</div>
            </div>
          </div>
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Invoice No.</th>
                  <th>Period</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {BILLING_HISTORY.map((inv) => (
                  <tr key={inv.id}>
                    <td>
                      <strong>{inv.id}</strong>
                    </td>
                    <td>{inv.period}</td>
                    <td>
                      <strong>{inv.amount}</strong>
                    </td>
                    <td>
                      <span className="erp-badge erp-badge-success">{inv.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="erp-card" aria-label="Payment method">
          <h2 className="erp-card-title">Payment Method</h2>
          <div className="erp-list-sub" style={{ marginBottom: '12px' }}>
            Manage how you pay for your subscription.
          </div>
          <div className="erp-list-row" style={{ marginBottom: '12px' }}>
            <div>
              <div className="erp-list-title">Visa •••• 4321</div>
              <div className="erp-list-sub">Expires 09/28</div>
            </div>
            <span className="erp-badge erp-badge-success">Default</span>
          </div>
          <button
            type="button"
            className="erp-btn erp-btn-full"
            onClick={() => {
              setToast('Payment method dialog opened');
              setTimeout(() => setToast(null), 2200);
            }}
          >
            + Add Payment Method
          </button>
        </section>
      </div>

      {/* Upgrade Plan Section */}
      <section className="erp-card" aria-label="Upgrade your plan">
        <div className="erp-card-head">
          <div>
            <h2 className="erp-card-title">Upgrade Your Plan</h2>
            <div className="erp-list-sub">
              Get more capacity, modules and features as your business grows.
            </div>
          </div>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              type="button"
              className={`erp-btn erp-btn-sm ${billingCycle === 'monthly' ? 'erp-btn-primary' : ''}`}
              onClick={() => setBillingCycle('monthly')}
            >
              Monthly
            </button>
            <button
              type="button"
              className={`erp-btn erp-btn-sm ${billingCycle === 'yearly' ? 'erp-btn-primary' : ''}`}
              onClick={() => setBillingCycle('yearly')}
            >
              Yearly (Save 15%)
            </button>
          </div>
        </div>

        <div className="erp-plans-grid">
          <article
            className={`erp-plan-tier ${currentPlan === 'Starter' ? 'erp-plan-tier-active' : ''}`}
          >
            <div className="erp-card-title">Starter</div>
            <div className="erp-list-sub">A great choice for small teams.</div>
            <div className="erp-kpi-value">
              {starterPrice} <span className="erp-list-sub">/ month</span>
            </div>
            <div className="erp-list-sub">✓ Up to 20 users • Up to 3 branches</div>
            <div className="erp-list-sub">✓ Core modules (Sales, Purchase, Inventory)</div>
            <button
              type="button"
              className="erp-btn erp-btn-sm"
              onClick={() => switchPlan('Starter')}
            >
              {currentPlan === 'Starter' ? 'Current Plan' : 'Downgrade'}
            </button>
          </article>

          <article
            className={`erp-plan-tier ${currentPlan === 'Professional' ? 'erp-plan-tier-active' : ''}`}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className="erp-card-title">Professional</div>
              {currentPlan === 'Professional' ? (
                <span className="erp-badge erp-badge-success">Current Plan</span>
              ) : null}
            </div>
            <div className="erp-list-sub">Best for growing businesses.</div>
            <div className="erp-kpi-value">
              {proPrice} <span className="erp-list-sub">/ month</span>
            </div>
            <div className="erp-list-sub">✓ Up to 150 users • Up to 10 branches</div>
            <div className="erp-list-sub">✓ All business modules • 100 GB storage</div>
            <button
              type="button"
              className="erp-btn erp-btn-sm"
              onClick={() => switchPlan('Professional')}
            >
              {currentPlan === 'Professional' ? 'Current Plan' : 'Switch to Professional'}
            </button>
          </article>

          <article
            className={`erp-plan-tier ${currentPlan === 'Enterprise' ? 'erp-plan-tier-active' : ''}`}
          >
            <div className="erp-card-title">Enterprise</div>
            <div className="erp-list-sub">For larger organizations with advanced needs.</div>
            <div className="erp-kpi-value">
              {entPrice} <span className="erp-list-sub">/ month</span>
            </div>
            <div className="erp-list-sub">✓ Unlimited users &amp; branches • 500 GB storage</div>
            <div className="erp-list-sub">
              ✓ All modules + advanced controls &amp; priority support
            </div>
            <button
              type="button"
              className="erp-btn erp-btn-sm erp-btn-primary"
              onClick={() => switchPlan('Enterprise')}
            >
              {currentPlan === 'Enterprise' ? 'Current Plan' : 'Upgrade Plan →'}
            </button>
          </article>
        </div>
      </section>

      {toast ? (
        <div className="erp-toast" role="status" aria-live="polite">
          {toast}
        </div>
      ) : null}
    </ErpShell>
  );
}
