'use client';

import Link from 'next/link';
import { type FormEvent, useState } from 'react';
import { ErpShell } from '../../erp-shell';
import '../../erp.css';
import '../../erp-modules.css';
import '../../erp-stage2-fin.css';
import '../../erp-stage5-fin.css';

interface VendorContract {
  id: string;
  vendor: string;
  scope: string;
  value: string;
  renewalDate: string;
  status: 'Active' | 'Expiring Soon';
}

const INITIAL_CONTRACTS: VendorContract[] = [
  {
    id: 'CNT-2026-01',
    vendor: 'M/S Mammun Enterprises',
    scope: 'Annual Packaging Supply SLA',
    value: 'BDT 48,00,000',
    renewalDate: 'Jun 30, 2027',
    status: 'Active',
  },
  {
    id: 'CNT-2026-02',
    vendor: 'TechZone Bangladesh',
    scope: 'Corporate IT Hardware Rate Contract',
    value: 'BDT 35,00,000',
    renewalDate: 'Jan 15, 2027',
    status: 'Expiring Soon',
  },
  {
    id: 'CNT-2026-03',
    vendor: 'Green Supply Co.',
    scope: 'Office Supplies & Consumables',
    value: 'BDT 18,00,000',
    renewalDate: 'Sep 01, 2027',
    status: 'Active',
  },
];

const PO_AMENDMENTS = [
  {
    po: 'PO-2026-0147',
    change: 'Quantity increased from 40 to 45 units (+BDT 40,000)',
    actor: 'Saiful Islam',
    date: 'Nov 29, 2026',
  },
  {
    po: 'PO-2026-0145',
    change: 'Delivery warehouse shifted to Head Office Store',
    actor: 'Arif Hossain',
    date: 'Nov 27, 2026',
  },
];

const PURCHASE_RETURNS = [
  {
    id: 'PRN-2026-014',
    po: 'PO-2026-0142',
    vendor: 'Bismillah Imports',
    reason: '2 dented steel racks',
    credit: 'BDT 24,000',
  },
];

const LEAD_TIME_REPORTS = [
  {
    vendor: 'M/S Mammun Enterprises',
    avgLead: '2.1 days',
    onTime: '98%',
    orders: 14,
  },
  {
    vendor: 'TechZone Bangladesh',
    avgLead: '2.8 days',
    onTime: '95%',
    orders: 11,
  },
  { vendor: 'Green Supply Co.', avgLead: '3.9 days', onTime: '91%', orders: 9 },
];

export default function ProcurementContractsPage() {
  const [activeTab, setActiveTab] = useState<'contracts' | 'amendments' | 'returns' | 'reports'>(
    'contracts',
  );
  const [contracts, setContracts] = useState<VendorContract[]>(INITIAL_CONTRACTS);
  const [showModal, setShowModal] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const [vendor, setVendor] = useState('');
  const [scope, setScope] = useState('');
  const [value, setValue] = useState('24,00,000');

  const handleAddContract = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!vendor.trim() || !scope.trim()) return;
    const created: VendorContract = {
      id: `CNT-2026-0${contracts.length + 1}`,
      vendor: vendor.trim(),
      scope: scope.trim(),
      value: `BDT ${value}`,
      renewalDate: 'Dec 31, 2027',
      status: 'Active',
    };
    setContracts((prev) => [created, ...prev]);
    setVendor('');
    setScope('');
    setShowModal(false);
    setToastMsg(`Created vendor contract ${created.id}.`);
  };

  return (
    <ErpShell searchPlaceholder="Search contract, vendor, PO amendment, or purchase return...">
      <nav className="erp-breadcrumb" aria-label="Breadcrumb">
        <Link href="/erp/procurement">Procurement</Link>
        <span aria-hidden="true">&gt;</span>
        <span>Contracts, Amendments &amp; Returns</span>
      </nav>

      <header className="erp-page-head">
        <div>
          <h1 className="erp-page-title">Procurement Contracts, Amendments &amp; Reports</h1>
          <p className="erp-page-sub">
            Track annual supplier SLAs, PO revision history, vendor debit notes, and lead times.
          </p>
        </div>
        <div className="erp-page-actions">
          <button
            type="button"
            className="erp-btn erp-btn-primary"
            onClick={() => setShowModal(true)}
          >
            + New Contract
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

      <div className="erp-subtabs" role="tablist" aria-label="Procurement contract sections">
        {(
          [
            { id: 'contracts', label: 'Vendor Contracts' },
            { id: 'amendments', label: 'PO Amendments Log' },
            { id: 'returns', label: 'Purchase Returns' },
            { id: 'reports', label: 'Lead-Time Reports' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`erp-subtab ${activeTab === tab.id ? 'erp-subtab-active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'contracts' && (
        <div className="erp-s5-three-col">
          {contracts.map((c) => (
            <div key={c.id} className="erp-card">
              <div className="erp-card-head">
                <span className="erp-code-pill">{c.id}</span>
                <span
                  className={`erp-badge ${c.status === 'Active' ? 'erp-badge-success' : 'erp-badge-warning'}`}
                >
                  {c.status}
                </span>
              </div>
              <strong style={{ fontSize: 15 }}>{c.vendor}</strong>
              <p className="erp-page-sub" style={{ margin: '4px 0 10px' }}>
                {c.scope}
              </p>
              <div className="erp-kv-list">
                <div className="erp-kv-row">
                  <span>Contract Value</span>
                  <strong>{c.value}</strong>
                </div>
                <div className="erp-kv-row">
                  <span>Renewal Date</span>
                  <strong>{c.renewalDate}</strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'amendments' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">PO Amendments Log</h2>
          </div>
          <div className="erp-list-stack">
            {PO_AMENDMENTS.map((a) => (
              <div key={`${a.po}-${a.date}`} className="erp-list-row">
                <div>
                  <div className="erp-list-title">
                    {a.po} • {a.change}
                  </div>
                  <div className="erp-list-sub">
                    Updated by {a.actor} • {a.date}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'returns' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Purchase Returns &amp; Vendor Credit</h2>
          </div>
          <div className="erp-list-stack">
            {PURCHASE_RETURNS.map((r) => (
              <div key={r.id} className="erp-list-row">
                <div>
                  <div className="erp-list-title">
                    {r.id} ({r.po}) • {r.vendor}
                  </div>
                  <div className="erp-list-sub">{r.reason}</div>
                </div>
                <strong className="erp-tabular">{r.credit}</strong>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'reports' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Supplier Lead-Time &amp; SLA Performance</h2>
          </div>
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th scope="col">Supplier</th>
                  <th scope="col">Avg. Lead Time</th>
                  <th scope="col">On-Time Rate</th>
                  <th scope="col">Orders Evaluated</th>
                </tr>
              </thead>
              <tbody>
                {LEAD_TIME_REPORTS.map((r) => (
                  <tr key={r.vendor}>
                    <td>
                      <strong>{r.vendor}</strong>
                    </td>
                    <td>{r.avgLead}</td>
                    <td>
                      <span className="erp-badge erp-badge-success">{r.onTime}</span>
                    </td>
                    <td>{r.orders}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && (
        <div
          className="erp-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cnt-modal-title"
        >
          <button
            type="button"
            className="erp-modal-scrim"
            aria-label="Close modal"
            onClick={() => setShowModal(false)}
          />
          <form className="erp-modal-box" onSubmit={handleAddContract}>
            <div className="erp-modal-head">
              <h2 id="cnt-modal-title">New Vendor Contract</h2>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setShowModal(false)}
              >
                Close
              </button>
            </div>
            <div className="erp-form-grid">
              <label className="erp-form-field">
                <span>Vendor Name</span>
                <input
                  type="text"
                  required
                  value={vendor}
                  onChange={(e) => setVendor(e.target.value)}
                  placeholder="e.g., Sunrise Retail Supply"
                />
              </label>
              <label className="erp-form-field">
                <span>Contract Scope</span>
                <input
                  type="text"
                  required
                  value={scope}
                  onChange={(e) => setScope(e.target.value)}
                  placeholder="e.g., Annual POS Consumables"
                />
              </label>
              <label className="erp-form-field">
                <span>Annual Value (BDT)</span>
                <input
                  type="text"
                  required
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                />
              </label>
            </div>
            <div className="erp-page-actions">
              <button type="submit" className="erp-btn erp-btn-primary">
                Save Contract
              </button>
              <button type="button" className="erp-btn" onClick={() => setShowModal(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </ErpShell>
  );
}
