'use client';

import Link from 'next/link';
import { type FormEvent, useState } from 'react';
import { ErpShell } from '../../erp-shell';
import '../../erp-advanced.css';
import '../../erp-stage4-org.css';

type GovTab = 'mapping' | 'financial' | 'hours' | 'transfers';

interface BranchMapping {
  id: string;
  branch: string;
  warehouse: string;
  costCenter: string;
  posEnabled: boolean;
  status: 'Active' | 'Archived';
}

const INITIAL_MAPPINGS: BranchMapping[] = [
  {
    id: 'BR-01',
    branch: 'Head Office, Dhaka',
    warehouse: 'Dhaka Central Hub',
    costCenter: 'CC-DHAKA-01',
    posEnabled: true,
    status: 'Active',
  },
  {
    id: 'BR-02',
    branch: 'Chattogram Branch',
    warehouse: 'Agrabad Port Depot',
    costCenter: 'CC-CTG-02',
    posEnabled: true,
    status: 'Active',
  },
  {
    id: 'BR-03',
    branch: 'Uttara Showroom',
    warehouse: 'Uttara Retail Store',
    costCenter: 'CC-UTR-03',
    posEnabled: true,
    status: 'Active',
  },
  {
    id: 'BR-04',
    branch: 'Mirpur Legacy Outlet',
    warehouse: 'Mirpur Annex',
    costCenter: 'CC-MRP-04',
    posEnabled: false,
    status: 'Archived',
  },
];

export default function OrganizationGovernancePage() {
  const [activeTab, setActiveTab] = useState<GovTab>('mapping');
  const [mappings, setMappings] = useState<BranchMapping[]>(INITIAL_MAPPINGS);
  const [invoicePrefix, setInvoicePrefix] = useState('INV-BD-2026-');
  const [poPrefix, setPoPrefix] = useState('PO-2026-');
  const [fiscalCycle, setFiscalCycle] = useState('July – June (Bangladesh NBR)');
  const [savedNotice, setSavedNotice] = useState('');

  function handleSaveFinancial(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavedNotice(`Saved numbering rules (${invoicePrefix} / ${poPrefix}) and fiscal cycle.`);
  }

  function handleToggleArchive(id: string) {
    setMappings((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, status: m.status === 'Active' ? 'Archived' : 'Active' } : m,
      ),
    );
  }

  return (
    <ErpShell searchPlaceholder="Search branches, warehouses, numbering rules...">
      <div className="adv-page">
        <div className="adv-head">
          <div>
            <nav className="adv-breadcrumb" aria-label="Breadcrumb">
              <Link href="/erp">Organization</Link>
              <span aria-hidden="true">&gt;</span>
              <span>Branch &amp; Financial Governance</span>
            </nav>
            <h1 className="adv-title">Organization Governance &amp; Rules</h1>
            <p className="adv-subtitle">
              Configure branch-warehouse mapping, document numbering, operating hours, and archives.
            </p>
          </div>
        </div>

        {savedNotice ? (
          <div
            className="adv-card"
            role="status"
            style={{ background: '#eef9f4', borderColor: '#bfe3d2', padding: '10px 14px' }}
          >
            <strong>{savedNotice}</strong>
          </div>
        ) : null}

        <div className="adv-tabs-row" role="tablist" aria-label="Governance sections">
          {(
            [
              ['mapping', 'Branch-Warehouse Mapping'],
              ['financial', 'Financial & Numbering Settings'],
              ['hours', 'Operating Hours & Contacts'],
              ['transfers', 'Branch Transfers & Archived'],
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

        {activeTab === 'mapping' ? (
          <section className="adv-card">
            <div className="adv-card-head">
              <h2 className="adv-card-title">Branch-Warehouse &amp; Cost Center Mapping</h2>
            </div>
            <div className="adv-table-wrap">
              <table className="adv-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Branch</th>
                    <th>Default Warehouse</th>
                    <th>Cost Center</th>
                    <th>POS</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {mappings
                    .filter((m) => m.status === 'Active')
                    .map((row) => (
                      <tr key={row.id}>
                        <td>
                          <strong>{row.id}</strong>
                        </td>
                        <td>{row.branch}</td>
                        <td>{row.warehouse}</td>
                        <td>{row.costCenter}</td>
                        <td>{row.posEnabled ? 'Enabled' : 'Disabled'}</td>
                        <td>
                          <span className="adv-pill adv-pill-green">{row.status}</span>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {activeTab === 'financial' ? (
          <section className="adv-card">
            <div className="adv-card-head">
              <h2 className="adv-card-title">Financial &amp; Document Numbering Rules</h2>
            </div>
            <form
              onSubmit={handleSaveFinancial}
              style={{ display: 'grid', gap: 14, maxWidth: 540 }}
            >
              <div className="adv-form-field">
                <label className="adv-form-label" htmlFor="gov-inv-prefix">
                  Sales Invoice Prefix
                </label>
                <input
                  id="gov-inv-prefix"
                  type="text"
                  className="adv-form-input"
                  value={invoicePrefix}
                  onChange={(e) => setInvoicePrefix(e.target.value)}
                />
              </div>
              <div className="adv-form-field">
                <label className="adv-form-label" htmlFor="gov-po-prefix">
                  Purchase Order Prefix
                </label>
                <input
                  id="gov-po-prefix"
                  type="text"
                  className="adv-form-input"
                  value={poPrefix}
                  onChange={(e) => setPoPrefix(e.target.value)}
                />
              </div>
              <div className="adv-form-field">
                <label className="adv-form-label" htmlFor="gov-fiscal">
                  Fiscal Year Cycle
                </label>
                <select
                  id="gov-fiscal"
                  className="adv-form-input"
                  value={fiscalCycle}
                  onChange={(e) => setFiscalCycle(e.target.value)}
                >
                  <option value="July – June (Bangladesh NBR)">July – June (Bangladesh NBR)</option>
                  <option value="January – December">January – December</option>
                </select>
              </div>
              <button type="submit" className="adv-btn-primary" style={{ width: 'fit-content' }}>
                Save Governance Rules
              </button>
            </form>
          </section>
        ) : null}

        {activeTab === 'hours' ? (
          <section className="adv-card">
            <div className="adv-card-head">
              <h2 className="adv-card-title">Operating Hours &amp; Branch Contacts</h2>
            </div>
            <div className="adv-table-wrap">
              <table className="adv-table">
                <thead>
                  <tr>
                    <th>Branch</th>
                    <th>Operating Days</th>
                    <th>Hours (BST)</th>
                    <th>Branch Lead</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Head Office, Dhaka</td>
                    <td>Sun – Thu</td>
                    <td>09:00 AM – 06:00 PM</td>
                    <td>Ahmed Rahman</td>
                  </tr>
                  <tr>
                    <td>Chattogram Branch</td>
                    <td>Sat – Thu</td>
                    <td>09:30 AM – 06:30 PM</td>
                    <td>Rifat Karim</td>
                  </tr>
                  <tr>
                    <td>Uttara Showroom</td>
                    <td>Daily</td>
                    <td>10:00 AM – 09:00 PM</td>
                    <td>Tanvir Hasan</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {activeTab === 'transfers' ? (
          <section className="adv-card">
            <div className="adv-card-head">
              <h2 className="adv-card-title">Branch Transfers &amp; Archived Branches</h2>
            </div>
            <div className="adv-table-wrap">
              <table className="adv-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Branch</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {mappings.map((row) => (
                    <tr key={row.id}>
                      <td>{row.id}</td>
                      <td>{row.branch}</td>
                      <td>
                        <span
                          className={`adv-pill ${
                            row.status === 'Active' ? 'adv-pill-green' : 'adv-pill-neutral'
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="adv-btn-secondary"
                          style={{ minHeight: 34, padding: '4px 10px', fontSize: 12 }}
                          onClick={() => handleToggleArchive(row.id)}
                        >
                          {row.status === 'Active' ? 'Archive' : 'Restore'}
                        </button>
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
