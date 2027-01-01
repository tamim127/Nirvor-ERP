'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AdminShell } from '../admin-shell';

interface PlatformModule {
  id: string;
  name: string;
  category: string;
  version: string;
  tenantsEnabled: number;
  status: 'GA' | 'Beta';
  description: string;
}

const MODULES: PlatformModule[] = [
  {
    id: 'm1',
    name: 'Sales & CRM',
    category: 'Commercial',
    version: 'v1.4.2',
    tenantsEnabled: 242,
    status: 'GA',
    description: 'Quotations, sales orders, invoices, CRM pipeline and lead scoring.',
  },
  {
    id: 'm2',
    name: 'Point of Sale (POS)',
    category: 'Retail',
    version: 'v1.3.0',
    tenantsEnabled: 184,
    status: 'GA',
    description: 'Fast barcode billing, BDT VAT calculation, and offline-resilient receipts.',
  },
  {
    id: 'm3',
    name: 'Inventory & Warehouses',
    category: 'Supply Chain',
    version: 'v1.5.0',
    tenantsEnabled: 229,
    status: 'GA',
    description: 'Multi-warehouse bins, stock transfers, batch/expiry and valuation.',
  },
  {
    id: 'm4',
    name: 'HR, Payroll & Recruitment',
    category: 'People',
    version: 'v1.2.1',
    tenantsEnabled: 146,
    status: 'GA',
    description: 'Employee directory, attendance, Bangladesh payroll, and hiring pipeline.',
  },
  {
    id: 'm5',
    name: 'E-commerce Storefront',
    category: 'Digital',
    version: 'v1.0.0',
    tenantsEnabled: 68,
    status: 'Beta',
    description: 'Online storefront orders, real-time SKU sync, coupons and bKash checkout.',
  },
];

const INITIAL_ASSIGNMENTS = [
  {
    tenant: 'ABC Trading Ltd.',
    sales: true,
    pos: true,
    inventory: true,
    hr: true,
    ecommerce: true,
  },
  {
    tenant: 'Dhaka Apparel Co.',
    sales: true,
    pos: false,
    inventory: true,
    hr: true,
    ecommerce: false,
  },
  {
    tenant: 'Green Mart Retail',
    sales: true,
    pos: true,
    inventory: true,
    hr: false,
    ecommerce: true,
  },
  { tenant: 'Nexora Pharma', sales: true, pos: false, inventory: true, hr: true, ecommerce: false },
];

export default function AdminModulesPage() {
  const [activeTab, setActiveTab] = useState<
    'Module Catalog' | 'Tenant Assignment' | 'Usage Metering'
  >('Module Catalog');
  const [selectedModId, setSelectedModId] = useState(MODULES[0]?.id ?? 'm1');
  const [assignments, setAssignments] = useState(INITIAL_ASSIGNMENTS);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const selectedMod = MODULES.find((m) => m.id === selectedModId) ?? MODULES[0];

  return (
    <AdminShell searchPlaceholder="Search platform modules, tenant assignments, metering...">
      <div className="adm-breadcrumb">
        <Link href="/admin">Super Admin</Link>
        <span>›</span>
        <span>Modules &amp; Usage Metering</span>
      </div>

      <div className="adm-page-header">
        <div>
          <h1 className="adm-page-title">Module Catalog, Assignments &amp; Metering</h1>
          <p className="adm-page-sub">
            Manage SaaS module releases, tenant feature assignments, and platform resource metering.
          </p>
        </div>
      </div>

      <div
        style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}
        role="tablist"
        aria-label="Module management sections"
      >
        {(['Module Catalog', 'Tenant Assignment', 'Usage Metering'] as const).map((tab) => (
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

      {activeTab === 'Module Catalog' && selectedMod ? (
        <div className="adm-tenants-split">
          <section className="adm-card" aria-label="Module catalog">
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Module</th>
                    <th>Category</th>
                    <th>Version</th>
                    <th>Tenants Enabled</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {MODULES.map((m) => (
                    <tr key={m.id} className={m.id === selectedMod.id ? 'adm-row-selected' : ''}>
                      <td>
                        <button
                          type="button"
                          className="adm-row-btn"
                          onClick={() => setSelectedModId(m.id)}
                        >
                          {m.name}
                        </button>
                      </td>
                      <td>{m.category}</td>
                      <td>{m.version}</td>
                      <td>
                        <strong>{m.tenantsEnabled}</strong>
                      </td>
                      <td>
                        <span
                          className={`adm-badge ${m.status === 'GA' ? 'adm-badge-success' : 'adm-badge-info'}`}
                        >
                          {m.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <aside className="adm-card" aria-label="Module details">
            <div className="adm-card-head">
              <div>
                <h2 className="adm-card-title">{selectedMod.name}</h2>
                <div className="adm-list-sub">
                  {selectedMod.category} • {selectedMod.version}
                </div>
              </div>
              <span
                className={`adm-badge ${selectedMod.status === 'GA' ? 'adm-badge-success' : 'adm-badge-info'}`}
              >
                {selectedMod.status}
              </span>
            </div>
            <p className="adm-list-sub" style={{ marginBottom: '14px' }}>
              {selectedMod.description}
            </p>
            <div className="adm-list-row">
              <span>Active Tenant Installations</span>
              <strong>{selectedMod.tenantsEnabled} / 248</strong>
            </div>
          </aside>
        </div>
      ) : null}

      {activeTab === 'Tenant Assignment' ? (
        <section className="adm-card" aria-label="Tenant module assignment matrix">
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Tenant</th>
                  <th>Sales &amp; CRM</th>
                  <th>POS</th>
                  <th>Inventory</th>
                  <th>HR &amp; Payroll</th>
                  <th>E-commerce</th>
                </tr>
              </thead>
              <tbody>
                {assignments.map((row) => (
                  <tr key={row.tenant}>
                    <td>
                      <strong>{row.tenant}</strong>
                    </td>
                    {(['sales', 'pos', 'inventory', 'hr', 'ecommerce'] as const).map((key) => (
                      <td key={key}>
                        <input
                          type="checkbox"
                          checked={row[key]}
                          aria-label={`${row.tenant} ${key}`}
                          onChange={() => {
                            setAssignments((prev) =>
                              prev.map((r) =>
                                r.tenant === row.tenant ? { ...r, [key]: !r[key] } : r,
                              ),
                            );
                            notify(`Updated ${key} entitlement for ${row.tenant}`);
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

      {activeTab === 'Usage Metering' ? (
        <section className="adm-card" aria-label="Platform usage metering">
          <div className="adm-list-stack">
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                <span>API Requests (Monthly Quota)</span>
                <strong>4.28M / 5.00M (86%)</strong>
              </div>
              <div className="adm-usage-track">
                <div className="adm-usage-fill" style={{ width: '86%' }} />
              </div>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                <span>Object Storage (Invoices &amp; Attachments)</span>
                <strong>1.92 TB / 3.00 TB (64%)</strong>
              </div>
              <div className="adm-usage-track">
                <div className="adm-usage-fill" style={{ width: '64%' }} />
              </div>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                <span>Transactional SMS &amp; Email Relay</span>
                <strong>312K / 500K (62%)</strong>
              </div>
              <div className="adm-usage-track">
                <div className="adm-usage-fill" style={{ width: '62%' }} />
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {toast ? (
        <div className="adm-toast" role="status" aria-live="polite">
          {toast}
        </div>
      ) : null}
    </AdminShell>
  );
}
