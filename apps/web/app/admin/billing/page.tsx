'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AdminShell } from '../admin-shell';

interface PlanCatalogItem {
  id: string;
  name: string;
  monthlyBdt: number;
  annualBdt: number;
  maxUsers: string;
  maxBranches: string;
  activeTenants: number;
}

interface BillingInvoice {
  id: string;
  tenant: string;
  plan: string;
  date: string;
  amount: number;
  status: 'Paid' | 'Pending' | 'Refunded';
}

const INITIAL_PLANS: PlanCatalogItem[] = [
  {
    id: 'p1',
    name: 'Starter',
    monthlyBdt: 2500,
    annualBdt: 2125,
    maxUsers: '20',
    maxBranches: '3',
    activeTenants: 36,
  },
  {
    id: 'p2',
    name: 'Business',
    monthlyBdt: 5000,
    annualBdt: 4250,
    maxUsers: '75',
    maxBranches: '5',
    activeTenants: 96,
  },
  {
    id: 'p3',
    name: 'Professional',
    monthlyBdt: 7500,
    annualBdt: 6375,
    maxUsers: '150',
    maxBranches: '10',
    activeTenants: 79,
  },
  {
    id: 'p4',
    name: 'Enterprise',
    monthlyBdt: 15000,
    annualBdt: 12750,
    maxUsers: 'Unlimited',
    maxBranches: 'Unlimited',
    activeTenants: 37,
  },
];

const FEATURE_MATRIX = [
  { feature: 'Sales, Quotations & POS', starter: true, business: true, pro: true, ent: true },
  { feature: 'Multi-Warehouse Inventory', starter: false, business: true, pro: true, ent: true },
  {
    feature: 'Accounting & VAT (Mushak 6.3)',
    starter: false,
    business: true,
    pro: true,
    ent: true,
  },
  { feature: 'HR, Payroll & Recruitment', starter: false, business: false, pro: true, ent: true },
  { feature: 'E-commerce Storefront Sync', starter: false, business: false, pro: true, ent: true },
  { feature: 'Dedicated SLA & Audit API', starter: false, business: false, pro: false, ent: true },
];

const INITIAL_BILLING: BillingInvoice[] = [
  {
    id: 'PINV-2026-901',
    tenant: 'ABC Trading Ltd.',
    plan: 'Professional',
    date: 'Nov 30, 2026',
    amount: 7500,
    status: 'Paid',
  },
  {
    id: 'PINV-2026-900',
    tenant: 'Nexora Pharma',
    plan: 'Enterprise',
    date: 'Nov 29, 2026',
    amount: 15000,
    status: 'Paid',
  },
  {
    id: 'PINV-2026-899',
    tenant: 'Bengal Finance',
    plan: 'Business',
    date: 'Nov 28, 2026',
    amount: 5000,
    status: 'Pending',
  },
  {
    id: 'PINV-2026-898',
    tenant: 'Green Mart Retail',
    plan: 'Starter',
    date: 'Nov 25, 2026',
    amount: 2500,
    status: 'Refunded',
  },
];

export default function AdminBillingPage() {
  const [activeTab, setActiveTab] = useState<
    'Plan Catalog' | 'Feature Entitlements' | 'Platform Billing'
  >('Plan Catalog');
  const [plans, setPlans] = useState<PlanCatalogItem[]>(INITIAL_PLANS);
  const [invoices, setInvoices] = useState<BillingInvoice[]>(INITIAL_BILLING);
  const [matrix, setMatrix] = useState(FEATURE_MATRIX);
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [newPlanName, setNewPlanName] = useState('Growth Plus');
  const [newPlanPrice, setNewPlanPrice] = useState(9500);
  const [newPlanUsers, setNewPlanUsers] = useState('250');
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const handleCreatePlan = (event: React.FormEvent) => {
    event.preventDefault();
    const monthly = Math.max(500, newPlanPrice);
    const created: PlanCatalogItem = {
      id: `p${Date.now()}`,
      name: newPlanName.trim() || 'Custom Plan',
      monthlyBdt: monthly,
      annualBdt: Math.round(monthly * 0.85),
      maxUsers: newPlanUsers.trim() || '100',
      maxBranches: '15',
      activeTenants: 0,
    };
    setPlans((prev) => [...prev, created]);
    setPlanModalOpen(false);
    notify(`Created plan ${created.name}`);
  };

  return (
    <AdminShell searchPlaceholder="Search plans, invoices, entitlements...">
      <div className="adm-breadcrumb">
        <Link href="/admin">Super Admin</Link>
        <span>›</span>
        <span>Plans &amp; Platform Billing</span>
      </div>

      <div className="adm-page-header">
        <div>
          <h1 className="adm-page-title">Plan Catalog, Entitlements &amp; Billing</h1>
          <p className="adm-page-sub">
            Configure SaaS subscription tiers, module entitlements, platform invoices and refunds.
          </p>
        </div>
        <div className="adm-header-actions">
          <button
            type="button"
            className="adm-btn adm-btn-primary"
            onClick={() => setPlanModalOpen(true)}
          >
            + Create Plan
          </button>
        </div>
      </div>

      <section className="adm-kpi-5" aria-label="Billing KPIs">
        <article className="adm-kpi-card">
          <div className="adm-kpi-icon" aria-hidden="true">
            ৳
          </div>
          <div>
            <div className="adm-list-sub">Monthly Recurring (MRR)</div>
            <div className="adm-kpi-value">BDT 24,80,000</div>
          </div>
        </article>
        <article className="adm-kpi-card">
          <div className="adm-kpi-icon" aria-hidden="true">
            ▤
          </div>
          <div>
            <div className="adm-list-sub">Active Plans</div>
            <div className="adm-kpi-value">{plans.length}</div>
          </div>
        </article>
        <article className="adm-kpi-card">
          <div className="adm-kpi-icon" aria-hidden="true">
            ✓
          </div>
          <div>
            <div className="adm-list-sub">Collection Rate</div>
            <div className="adm-kpi-value">97.4%</div>
          </div>
        </article>
        <article className="adm-kpi-card">
          <div className="adm-kpi-icon" aria-hidden="true">
            ◷
          </div>
          <div>
            <div className="adm-list-sub">Pending Invoices</div>
            <div className="adm-kpi-value">
              {invoices.filter((i) => i.status === 'Pending').length}
            </div>
          </div>
        </article>
        <article className="adm-kpi-card">
          <div className="adm-kpi-icon" aria-hidden="true">
            ↺
          </div>
          <div>
            <div className="adm-list-sub">Refunds (30d)</div>
            <div className="adm-kpi-value">
              {invoices.filter((i) => i.status === 'Refunded').length}
            </div>
          </div>
        </article>
      </section>

      <div
        style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}
        role="tablist"
        aria-label="Billing sections"
      >
        {(['Plan Catalog', 'Feature Entitlements', 'Platform Billing'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            className={`adm-btn adm-btn-sm ${activeTab === tab ? 'adm-btn-primary' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'Plan Catalog' ? (
        <section className="adm-card" aria-label="Plan catalog">
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Plan Name</th>
                  <th>Monthly Price</th>
                  <th>Annual (15% Off)</th>
                  <th>Max Users</th>
                  <th>Max Branches</th>
                  <th>Active Tenants</th>
                </tr>
              </thead>
              <tbody>
                {plans.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <strong>{p.name}</strong>
                    </td>
                    <td>
                      <strong>BDT {p.monthlyBdt.toLocaleString('en-IN')}</strong>
                    </td>
                    <td>BDT {p.annualBdt.toLocaleString('en-IN')} / mo</td>
                    <td>{p.maxUsers}</td>
                    <td>{p.maxBranches}</td>
                    <td>
                      <span className="adm-badge adm-badge-success">{p.activeTenants}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {activeTab === 'Feature Entitlements' ? (
        <section className="adm-card" aria-label="Feature entitlement matrix">
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Feature / Module</th>
                  <th>Starter</th>
                  <th>Business</th>
                  <th>Professional</th>
                  <th>Enterprise</th>
                </tr>
              </thead>
              <tbody>
                {matrix.map((row) => (
                  <tr key={row.feature}>
                    <td>
                      <strong>{row.feature}</strong>
                    </td>
                    {(['starter', 'business', 'pro', 'ent'] as const).map((tier) => (
                      <td key={tier}>
                        <input
                          type="checkbox"
                          checked={row[tier]}
                          aria-label={`${row.feature} ${tier}`}
                          onChange={() => {
                            setMatrix((prev) =>
                              prev.map((r) =>
                                r.feature === row.feature ? { ...r, [tier]: !r[tier] } : r,
                              ),
                            );
                            notify(`Updated entitlement: ${row.feature}`);
                          }}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {activeTab === 'Platform Billing' ? (
        <section className="adm-card" aria-label="Platform invoices and refunds">
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Tenant</th>
                  <th>Plan</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.id}>
                    <td>
                      <strong>{inv.id}</strong>
                    </td>
                    <td>{inv.tenant}</td>
                    <td>{inv.plan}</td>
                    <td>{inv.date}</td>
                    <td>
                      <strong>BDT {inv.amount.toLocaleString('en-IN')}</strong>
                    </td>
                    <td>
                      <span
                        className={`adm-badge ${inv.status === 'Paid' ? 'adm-badge-success' : inv.status === 'Pending' ? 'adm-badge-warning' : 'adm-badge-info'}`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td>
                      {inv.status === 'Paid' ? (
                        <button
                          type="button"
                          className="adm-btn adm-btn-sm"
                          onClick={() => {
                            setInvoices((prev) =>
                              prev.map((x) => (x.id === inv.id ? { ...x, status: 'Refunded' } : x)),
                            );
                            notify(`Issued refund for ${inv.id}`);
                          }}
                        >
                          Issue Refund
                        </button>
                      ) : inv.status === 'Pending' ? (
                        <button
                          type="button"
                          className="adm-btn adm-btn-sm adm-btn-primary"
                          onClick={() => {
                            setInvoices((prev) =>
                              prev.map((x) => (x.id === inv.id ? { ...x, status: 'Paid' } : x)),
                            );
                            notify(`Marked ${inv.id} as Paid`);
                          }}
                        >
                          Mark Paid
                        </button>
                      ) : (
                        <span className="adm-list-sub">Refunded</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {planModalOpen ? (
        <div className="adm-modal-backdrop">
          <section className="adm-modal" aria-label="Create subscription plan">
            <div className="adm-card-head" style={{ marginBottom: 0 }}>
              <h2 className="adm-card-title">Create Subscription Plan</h2>
              <button
                type="button"
                className="adm-btn adm-btn-sm"
                onClick={() => setPlanModalOpen(false)}
              >
                Close
              </button>
            </div>
            <form onSubmit={handleCreatePlan} className="adm-form-grid">
              <label className="adm-form-field adm-form-full">
                <span>Plan Name</span>
                <input
                  type="text"
                  className="adm-input"
                  value={newPlanName}
                  onChange={(e) => setNewPlanName(e.target.value)}
                  required
                />
              </label>
              <label className="adm-form-field">
                <span>Monthly Price (BDT)</span>
                <input
                  type="number"
                  min={500}
                  className="adm-input"
                  value={newPlanPrice}
                  onChange={(e) => setNewPlanPrice(Number(e.target.value) || 500)}
                  required
                />
              </label>
              <label className="adm-form-field">
                <span>Max Users</span>
                <input
                  type="text"
                  className="adm-input"
                  value={newPlanUsers}
                  onChange={(e) => setNewPlanUsers(e.target.value)}
                  required
                />
              </label>
              <div
                className="adm-form-full"
                style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}
              >
                <button type="button" className="adm-btn" onClick={() => setPlanModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="adm-btn adm-btn-primary">
                  Save Plan
                </button>
              </div>
            </form>
          </section>
        </div>
      ) : null}

      {toast ? (
        <div className="adm-toast" role="status" aria-live="polite">
          {toast}
        </div>
      ) : null}
    </AdminShell>
  );
}
