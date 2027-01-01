'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { AdminShell } from '../admin-shell';

type TenantPlan = 'Starter' | 'Business' | 'Professional' | 'Enterprise';
type TenantStatus = 'Active' | 'Trial' | 'Suspended' | 'Expiring';

interface TenantRecord {
  id: string;
  name: string;
  domain: string;
  industry: string;
  location: string;
  plan: TenantPlan;
  status: TenantStatus;
  users: number;
  seatLimit: number;
  modules: string;
  createdOn: string;
  contact: string;
  email: string;
  phone: string;
  billingCycle: string;
  nextRenewal: string;
  planAmount: string;
  storagePct: number;
  apiPct: number;
  txPct: number;
}

const INITIAL_TENANTS: TenantRecord[] = [
  {
    id: 't1',
    name: 'ABC Trading Ltd.',
    domain: 'abc.nirvorerp.com',
    industry: 'Trading & Distribution',
    location: 'Dhaka, Bangladesh',
    plan: 'Business',
    status: 'Active',
    users: 120,
    seatLimit: 200,
    modules: '12 / 18',
    createdOn: 'Nov 28, 2026',
    contact: 'Md. Tanvir Hasan',
    email: 'tanvir@abctrading.com',
    phone: '+880 1712-345678',
    billingCycle: 'Monthly',
    nextRenewal: 'Dec 28, 2026',
    planAmount: 'BDT 24,000 / month',
    storagePct: 37,
    apiPct: 30,
    txPct: 25,
  },
  {
    id: 't2',
    name: 'Dhaka Apparel Co.',
    domain: 'dhakaapparel.nirvorerp.com',
    industry: 'Garments & Textiles',
    location: 'Gazipur, Bangladesh',
    plan: 'Professional',
    status: 'Active',
    users: 340,
    seatLimit: 500,
    modules: '15 / 18',
    createdOn: 'Nov 27, 2026',
    contact: 'Sadia Afrin',
    email: 'sadia@dhakaapparel.com',
    phone: '+880 1811-223344',
    billingCycle: 'Annual',
    nextRenewal: 'Nov 27, 2027',
    planAmount: 'BDT 42,000 / month',
    storagePct: 62,
    apiPct: 54,
    txPct: 48,
  },
  {
    id: 't3',
    name: 'Green Mart Retail',
    domain: 'greenmart.nirvorerp.com',
    industry: 'Retail & POS',
    location: 'Dhaka, Bangladesh',
    plan: 'Starter',
    status: 'Trial',
    users: 25,
    seatLimit: 50,
    modules: '8 / 18',
    createdOn: 'Nov 26, 2026',
    contact: 'Kamrul Islam',
    email: 'kamrul@greenmart.bd',
    phone: '+880 1914-552310',
    billingCycle: 'Trial (14 Days)',
    nextRenewal: 'Dec 10, 2026',
    planAmount: 'BDT 2,500 / month',
    storagePct: 18,
    apiPct: 15,
    txPct: 22,
  },
  {
    id: 't4',
    name: 'Nexora Pharma',
    domain: 'nexorapharma.nirvorerp.com',
    industry: 'Pharmaceuticals',
    location: 'Tejgaon, Dhaka',
    plan: 'Enterprise',
    status: 'Active',
    users: 520,
    seatLimit: 1000,
    modules: '16 / 18',
    createdOn: 'Nov 24, 2026',
    contact: 'Dr. Ashfaq Ahmed',
    email: 'ashfaq@nexora.bd',
    phone: '+880 1715-908112',
    billingCycle: 'Annual',
    nextRenewal: 'Nov 24, 2027',
    planAmount: 'BDT 85,000 / month',
    storagePct: 71,
    apiPct: 66,
    txPct: 59,
  },
  {
    id: 't5',
    name: 'Prime Manufacturing',
    domain: 'primefab.nirvorerp.com',
    industry: 'Manufacturing',
    location: 'Narayanganj, Bangladesh',
    plan: 'Enterprise',
    status: 'Suspended',
    users: 410,
    seatLimit: 500,
    modules: '16 / 18',
    createdOn: 'Nov 20, 2026',
    contact: 'Saiful Islam',
    email: 'saiful@primefab.bd',
    phone: '+880 1722-889100',
    billingCycle: 'Monthly',
    nextRenewal: 'Overdue',
    planAmount: 'BDT 48,000 / month',
    storagePct: 45,
    apiPct: 12,
    txPct: 9,
  },
  {
    id: 't6',
    name: 'Bengal Finance',
    domain: 'bengalfinance.nirvorerp.com',
    industry: 'Financial Services',
    location: 'Motijheel, Dhaka',
    plan: 'Professional',
    status: 'Expiring',
    users: 210,
    seatLimit: 250,
    modules: '13 / 18',
    createdOn: 'Nov 15, 2026',
    contact: 'Mahmudul Hasan',
    email: 'mahmud@bengalfin.bd',
    phone: '+880 1711-404505',
    billingCycle: 'Monthly',
    nextRenewal: 'Dec 03, 2026',
    planAmount: 'BDT 18,000 / month',
    storagePct: 52,
    apiPct: 41,
    txPct: 38,
  },
];

function tenantStatusClass(status: TenantStatus): string {
  switch (status) {
    case 'Active':
      return 'adm-badge adm-badge-success';
    case 'Trial':
      return 'adm-badge adm-badge-warning';
    case 'Suspended':
      return 'adm-badge adm-badge-danger';
    case 'Expiring':
      return 'adm-badge adm-badge-warning';
  }
}

export default function AdminTenantsPage() {
  const [tenants, setTenants] = useState<TenantRecord[]>(INITIAL_TENANTS);
  const [search, setSearch] = useState('');
  const [planFilter, setPlanFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedId, setSelectedId] = useState(INITIAL_TENANTS[0]?.id ?? 't1');
  const [supportAccess, setSupportAccess] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState('Sylhet Tea Estates Ltd.');
  const [newDomain, setNewDomain] = useState('sylhettea.nirvorerp.com');
  const [newPlan, setNewPlan] = useState<TenantPlan>('Business');
  const [newContact, setNewContact] = useState('Arif Chowdhury');
  const [toast, setToast] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tenants.filter((t) => {
      const matchesQ =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.domain.toLowerCase().includes(q) ||
        t.contact.toLowerCase().includes(q);
      const matchesPlan = planFilter === 'All' || t.plan === planFilter;
      const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
      return matchesQ && matchesPlan && matchesStatus;
    });
  }, [tenants, search, planFilter, statusFilter]);

  const selectedTenant = tenants.find((t) => t.id === selectedId) ?? filtered[0] ?? tenants[0];
  if (!selectedTenant) return null;

  const handleAddTenant = (event: React.FormEvent) => {
    event.preventDefault();
    const id = `t${Date.now()}`;
    const created: TenantRecord = {
      id,
      name: newName.trim() || 'New Tenant',
      domain: newDomain.trim() || 'tenant.nirvorerp.com',
      industry: 'General Business',
      location: 'Dhaka, Bangladesh',
      plan: newPlan,
      status: 'Active',
      users: 15,
      seatLimit: 100,
      modules: '10 / 18',
      createdOn: 'Nov 30, 2026',
      contact: newContact.trim() || 'Admin Contact',
      email: 'admin@tenant.com.bd',
      phone: '+880 1711 000 222',
      billingCycle: 'Monthly',
      nextRenewal: 'Dec 30, 2026',
      planAmount: 'BDT 15,000 / month',
      storagePct: 8,
      apiPct: 5,
      txPct: 4,
    };
    setTenants((prev) => [created, ...prev]);
    setSelectedId(id);
    setAddOpen(false);
    setToast(`Created tenant ${created.name}`);
    setTimeout(() => setToast(null), 2600);
  };

  return (
    <AdminShell
      searchPlaceholder="Search tenants, organization, domain, plan..."
      onSearchChange={setSearch}
    >
      <div className="adm-breadcrumb">
        <Link href="/admin">Tenants</Link>
        <span>›</span>
        <span>Tenant Administration</span>
      </div>

      <div className="adm-page-header">
        <div>
          <h1 className="adm-page-title">Tenant Administration</h1>
          <p className="adm-page-sub">
            Manage organizations (tenants), their plans, access, usage and lifecycle.
          </p>
        </div>
        <div className="adm-header-actions">
          <button type="button" className="adm-btn">
            Export
          </button>
          <button type="button" className="adm-btn">
            Audit Log
          </button>
          <button
            type="button"
            className="adm-btn adm-btn-primary"
            onClick={() => setAddOpen(true)}
          >
            + Add Tenant
          </button>
        </div>
      </div>

      {/* 6 Tenant KPIs */}
      <section className="adm-kpi-6" aria-label="Tenant metrics">
        <article className="adm-kpi-card">
          <div className="adm-kpi-icon" aria-hidden="true">
            ⌂
          </div>
          <div>
            <div className="adm-list-sub">Total Tenants</div>
            <div className="adm-kpi-value">248</div>
          </div>
        </article>
        <article className="adm-kpi-card">
          <div className="adm-kpi-icon" aria-hidden="true">
            ✓
          </div>
          <div>
            <div className="adm-list-sub">Active Tenants</div>
            <div className="adm-kpi-value">231</div>
          </div>
        </article>
        <article className="adm-kpi-card">
          <div className="adm-kpi-icon" aria-hidden="true">
            ◷
          </div>
          <div>
            <div className="adm-list-sub">Trial Tenants</div>
            <div className="adm-kpi-value">7</div>
          </div>
        </article>
        <article className="adm-kpi-card">
          <div className="adm-kpi-icon" aria-hidden="true">
            !
          </div>
          <div>
            <div className="adm-list-sub">Suspended</div>
            <div className="adm-kpi-value">3</div>
          </div>
        </article>
        <article className="adm-kpi-card">
          <div className="adm-kpi-icon" aria-hidden="true">
            ⏱
          </div>
          <div>
            <div className="adm-list-sub">Expiring (30d)</div>
            <div className="adm-kpi-value">12</div>
          </div>
        </article>
        <article className="adm-kpi-card">
          <div className="adm-kpi-icon" aria-hidden="true">
            ↺
          </div>
          <div>
            <div className="adm-list-sub">Churned</div>
            <div className="adm-kpi-value">19</div>
          </div>
        </article>
      </section>

      <div className="adm-tenants-split">
        {/* Tenant Directory */}
        <section className="adm-card" aria-label="Tenant Directory">
          <div className="adm-card-head" style={{ flexWrap: 'wrap' }}>
            <h2 className="adm-card-title">Tenant Directory</h2>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <input
                type="search"
                className="adm-input"
                placeholder="Search by name, domain or contact..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Filter tenants"
              />
              <select
                className="adm-select"
                value={planFilter}
                onChange={(e) => setPlanFilter(e.target.value)}
                aria-label="Filter by plan"
              >
                <option value="All">All Plans</option>
                <option value="Starter">Starter</option>
                <option value="Business">Business</option>
                <option value="Professional">Professional</option>
                <option value="Enterprise">Enterprise</option>
              </select>
              <select
                className="adm-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by status"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Trial">Trial</option>
                <option value="Suspended">Suspended</option>
                <option value="Expiring">Expiring</option>
              </select>
            </div>
          </div>

          <div className="adm-table-wrap adm-table-desktop">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Organization / Domain</th>
                  <th>Plan</th>
                  <th>Status</th>
                  <th>Users</th>
                  <th>Modules</th>
                  <th>Created On</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((tenant) => {
                  const selected = tenant.id === selectedTenant.id;
                  return (
                    <tr key={tenant.id} className={selected ? 'adm-row-selected' : ''}>
                      <td>
                        <button
                          type="button"
                          className="adm-row-btn"
                          onClick={() => setSelectedId(tenant.id)}
                        >
                          {tenant.name}
                        </button>
                        <div className="adm-list-sub">{tenant.domain}</div>
                      </td>
                      <td>
                        <span className="adm-badge adm-badge-info">{tenant.plan}</span>
                      </td>
                      <td>
                        <span className={tenantStatusClass(tenant.status)}>{tenant.status}</span>
                      </td>
                      <td>{tenant.users}</td>
                      <td>{tenant.modules}</td>
                      <td>{tenant.createdOn}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="adm-mobile-cards">
            {filtered.map((tenant) => {
              const selected = tenant.id === selectedTenant.id;
              return (
                <button
                  key={tenant.id}
                  type="button"
                  className={`adm-mobile-card-btn ${selected ? 'adm-mobile-card-btn-active' : ''}`}
                  onClick={() => setSelectedId(tenant.id)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                    <strong>{tenant.name}</strong>
                    <span className={tenantStatusClass(tenant.status)}>{tenant.status}</span>
                  </div>
                  <div className="adm-list-sub">{tenant.domain}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                    <span className="adm-badge adm-badge-info">{tenant.plan}</span>
                    <span className="adm-list-sub">{tenant.users} users</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Tenant Detail Drawer */}
        <aside className="adm-card" aria-label="Tenant detail drawer">
          <div className="adm-card-head" style={{ marginBottom: '6px' }}>
            <div>
              <h2 className="adm-card-title">{selectedTenant.name}</h2>
              <div className="adm-list-sub">
                {selectedTenant.domain} • {selectedTenant.location}
              </div>
            </div>
            <span className={tenantStatusClass(selectedTenant.status)}>
              {selectedTenant.status}
            </span>
          </div>

          <div className="adm-list-stack">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
              <span>Primary Contact</span>
              <strong>{selectedTenant.contact}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
              <span>Email</span>
              <strong>{selectedTenant.email}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
              <span>Phone</span>
              <strong>{selectedTenant.phone}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
              <span>Current Plan</span>
              <strong>
                {selectedTenant.plan} ({selectedTenant.billingCycle})
              </strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
              <span>Next Renewal</span>
              <strong>{selectedTenant.nextRenewal}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
              <span>Plan Amount</span>
              <strong>{selectedTenant.planAmount}</strong>
            </div>

            <div style={{ borderTop: '1px solid #dfe8e5', paddingTop: '10px' }}>
              <div className="adm-list-title" style={{ marginBottom: '6px' }}>
                Usage Summary
              </div>
              <div className="adm-list-stack">
                <div>
                  <div
                    style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}
                  >
                    <span>Users</span>
                    <strong>
                      {selectedTenant.users} / {selectedTenant.seatLimit}
                    </strong>
                  </div>
                  <div className="adm-usage-track">
                    <div
                      className="adm-usage-fill"
                      style={{
                        width: `${Math.min(100, Math.round((selectedTenant.users / selectedTenant.seatLimit) * 100))}%`,
                      }}
                    />
                  </div>
                </div>
                <div>
                  <div
                    style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}
                  >
                    <span>Storage</span>
                    <strong>{selectedTenant.storagePct}%</strong>
                  </div>
                  <div className="adm-usage-track">
                    <div
                      className="adm-usage-fill"
                      style={{ width: `${selectedTenant.storagePct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div
              className="adm-list-row"
              style={{ flexDirection: 'column', alignItems: 'stretch', gap: '8px' }}
            >
              <div
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <div>
                  <div className="adm-list-title">Support Access</div>
                  <div className="adm-list-sub">Temporary platform support access</div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={supportAccess}
                  aria-label="Toggle temporary support access"
                  className={`adm-toggle-btn ${supportAccess ? 'adm-toggle-btn-on' : ''}`}
                  onClick={() => {
                    const next = !supportAccess;
                    setSupportAccess(next);
                    setToast(
                      `Support access ${next ? 'enabled (7 days)' : 'revoked'} for ${selectedTenant.name}`,
                    );
                    setTimeout(() => setToast(null), 2400);
                  }}
                >
                  <span className="adm-toggle-knob" />
                </button>
              </div>
              <div className="adm-list-sub">
                {supportAccess
                  ? 'Access: Read & Manage (Temporary) • Expires Dec 05, 2026'
                  : 'Support access is currently disabled.'}
              </div>
            </div>
          </div>
        </aside>
      </div>

      {addOpen ? (
        <div className="adm-modal-backdrop">
          <section className="adm-modal" aria-label="Add new tenant">
            <div className="adm-card-head" style={{ marginBottom: 0 }}>
              <h2 className="adm-card-title">Add Tenant</h2>
              <button
                type="button"
                className="adm-btn adm-btn-sm"
                onClick={() => setAddOpen(false)}
              >
                Close
              </button>
            </div>
            <form onSubmit={handleAddTenant} className="adm-form-grid">
              <label className="adm-form-field adm-form-full">
                <span>Organization Name</span>
                <input
                  type="text"
                  className="adm-input"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  required
                />
              </label>
              <label className="adm-form-field adm-form-full">
                <span>Workspace Domain</span>
                <input
                  type="text"
                  className="adm-input"
                  value={newDomain}
                  onChange={(e) => setNewDomain(e.target.value)}
                  required
                />
              </label>
              <label className="adm-form-field">
                <span>Plan</span>
                <select
                  className="adm-select"
                  value={newPlan}
                  onChange={(e) => setNewPlan(e.target.value as TenantPlan)}
                >
                  <option value="Starter">Starter</option>
                  <option value="Business">Business</option>
                  <option value="Professional">Professional</option>
                  <option value="Enterprise">Enterprise</option>
                </select>
              </label>
              <label className="adm-form-field">
                <span>Primary Contact</span>
                <input
                  type="text"
                  className="adm-input"
                  value={newContact}
                  onChange={(e) => setNewContact(e.target.value)}
                  required
                />
              </label>
              <div
                className="adm-form-full"
                style={{
                  display: 'flex',
                  gap: '8px',
                  justifyContent: 'flex-end',
                  marginTop: '6px',
                }}
              >
                <button type="button" className="adm-btn" onClick={() => setAddOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="adm-btn adm-btn-primary">
                  Create Tenant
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
