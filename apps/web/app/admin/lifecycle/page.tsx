'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AdminShell } from '../admin-shell';

interface LifecycleTenant {
  id: string;
  name: string;
  domain: string;
  plan: string;
  status: 'Active' | 'Suspended' | 'Archived';
  renewal: string;
  seats: string;
}

const INITIAL_LIFECYCLE: LifecycleTenant[] = [
  {
    id: 'lt1',
    name: 'ABC Trading Ltd.',
    domain: 'abc.nirvorerp.com',
    plan: 'Professional',
    status: 'Active',
    renewal: 'Dec 28, 2026',
    seats: '120 / 200',
  },
  {
    id: 'lt2',
    name: 'Prime Manufacturing',
    domain: 'primefab.nirvorerp.com',
    plan: 'Enterprise',
    status: 'Suspended',
    renewal: 'Overdue',
    seats: '410 / 500',
  },
  {
    id: 'lt3',
    name: 'Green Mart Retail',
    domain: 'greenmart.nirvorerp.com',
    plan: 'Starter',
    status: 'Active',
    renewal: 'Dec 10, 2026',
    seats: '25 / 50',
  },
  {
    id: 'lt4',
    name: 'Legacy Textiles',
    domain: 'legacy.nirvorerp.com',
    plan: 'Business',
    status: 'Archived',
    renewal: 'Ended',
    seats: '0 / 75',
  },
];

export default function AdminLifecyclePage() {
  const [activeTab, setActiveTab] = useState<
    'Tenant Lifecycle' | 'Subscription Details' | 'Feature & Plan Editor'
  >('Tenant Lifecycle');
  const [tenants, setTenants] = useState<LifecycleTenant[]>(INITIAL_LIFECYCLE);
  const [editTenant, setEditTenant] = useState<LifecycleTenant | null>(null);
  const [editName, setEditName] = useState('');
  const [editPlan, setEditPlan] = useState('Professional');
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const openEdit = (t: LifecycleTenant) => {
    setEditTenant(t);
    setEditName(t.name);
    setEditPlan(t.plan);
  };

  const saveEdit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!editTenant) return;
    setTenants((prev) =>
      prev.map((t) =>
        t.id === editTenant.id ? { ...t, name: editName.trim() || t.name, plan: editPlan } : t,
      ),
    );
    notify(`Updated tenant ${editName}`);
    setEditTenant(null);
  };

  return (
    <AdminShell searchPlaceholder="Search tenant lifecycle, subscriptions, features...">
      <div className="adm-breadcrumb">
        <Link href="/admin">Super Admin</Link>
        <span>›</span>
        <span>Tenant Lifecycle</span>
      </div>

      <div className="adm-page-header">
        <div>
          <h1 className="adm-page-title">Tenant Lifecycle, Subscriptions &amp; Plan Editor</h1>
          <p className="adm-page-sub">
            Suspend, reactivate, archive, or edit tenant subscriptions and feature flags.
          </p>
        </div>
      </div>

      <div
        style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}
        role="tablist"
        aria-label="Lifecycle tabs"
      >
        {(['Tenant Lifecycle', 'Subscription Details', 'Feature & Plan Editor'] as const).map(
          (tab) => (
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
          ),
        )}
      </div>

      {activeTab === 'Tenant Lifecycle' ? (
        <section className="adm-card" aria-label="Tenant lifecycle controls">
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Tenant</th>
                  <th>Plan</th>
                  <th>Seats</th>
                  <th>Renewal</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tenants.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <strong>{t.name}</strong>
                      <div className="adm-list-sub">{t.domain}</div>
                    </td>
                    <td>
                      <span className="adm-badge adm-badge-info">{t.plan}</span>
                    </td>
                    <td>{t.seats}</td>
                    <td>{t.renewal}</td>
                    <td>
                      <span
                        className={`adm-badge ${t.status === 'Active' ? 'adm-badge-success' : t.status === 'Suspended' ? 'adm-badge-danger' : 'adm-badge-neutral'}`}
                      >
                        {t.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="adm-btn adm-btn-sm"
                          onClick={() => openEdit(t)}
                        >
                          Edit
                        </button>
                        {t.status === 'Active' ? (
                          <button
                            type="button"
                            className="adm-btn adm-btn-sm"
                            onClick={() => {
                              setTenants((prev) =>
                                prev.map((x) =>
                                  x.id === t.id ? { ...x, status: 'Suspended' } : x,
                                ),
                              );
                              notify(`Suspended ${t.name}`);
                            }}
                          >
                            Suspend
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="adm-btn adm-btn-sm adm-btn-primary"
                            onClick={() => {
                              setTenants((prev) =>
                                prev.map((x) => (x.id === t.id ? { ...x, status: 'Active' } : x)),
                              );
                              notify(`Reactivated ${t.name}`);
                            }}
                          >
                            Reactivate
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {activeTab === 'Subscription Details' ? (
        <section className="adm-card" aria-label="Subscription details">
          <div className="adm-list-stack">
            {tenants.map((t) => (
              <div key={t.id} className="adm-list-row">
                <div>
                  <div className="adm-list-title">{t.name}</div>
                  <div className="adm-list-sub">
                    {t.plan} Plan • Seats: {t.seats} • Renewal: {t.renewal}
                  </div>
                </div>
                <span
                  className={`adm-badge ${t.status === 'Active' ? 'adm-badge-success' : 'adm-badge-warning'}`}
                >
                  {t.status}
                </span>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {activeTab === 'Feature & Plan Editor' ? (
        <section className="adm-card" aria-label="Feature and plan editor">
          <div className="adm-list-stack">
            <div className="adm-list-row">
              <div>
                <div className="adm-list-title">Mushak 6.3 VAT Engine</div>
                <div className="adm-list-sub">
                  Enabled on Business, Professional &amp; Enterprise tiers
                </div>
              </div>
              <span className="adm-badge adm-badge-success">GA</span>
            </div>
            <div className="adm-list-row">
              <div>
                <div className="adm-list-title">E-commerce Storefront &amp; bKash Sync</div>
                <div className="adm-list-sub">Enabled on Professional &amp; Enterprise tiers</div>
              </div>
              <span className="adm-badge adm-badge-info">Beta</span>
            </div>
          </div>
        </section>
      ) : null}

      {editTenant ? (
        <div className="adm-modal-backdrop">
          <section className="adm-modal" aria-label="Edit tenant">
            <div className="adm-card-head" style={{ marginBottom: 0 }}>
              <h2 className="adm-card-title">Edit Tenant</h2>
              <button
                type="button"
                className="adm-btn adm-btn-sm"
                onClick={() => setEditTenant(null)}
              >
                Close
              </button>
            </div>
            <form onSubmit={saveEdit} className="adm-form-grid">
              <label className="adm-form-field adm-form-full">
                <span>Organization Name</span>
                <input
                  type="text"
                  className="adm-input"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                />
              </label>
              <label className="adm-form-field adm-form-full">
                <span>Subscription Plan</span>
                <select
                  className="adm-select"
                  value={editPlan}
                  onChange={(e) => setEditPlan(e.target.value)}
                >
                  <option>Starter</option>
                  <option>Business</option>
                  <option>Professional</option>
                  <option>Enterprise</option>
                </select>
              </label>
              <div
                className="adm-form-full"
                style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}
              >
                <button type="button" className="adm-btn" onClick={() => setEditTenant(null)}>
                  Cancel
                </button>
                <button type="submit" className="adm-btn adm-btn-primary">
                  Save Changes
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
