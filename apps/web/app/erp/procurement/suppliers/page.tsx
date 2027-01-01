'use client';

import Link from 'next/link';
import { type FormEvent, useState } from 'react';
import { ErpShell } from '../../erp-shell';
import '../../erp.css';
import '../../erp-modules.css';
import '../../erp-stage2-fin.css';
import '../../erp-stage3-fin.css';

interface Supplier {
  id: string;
  initials: string;
  name: string;
  category: string;
  city: string;
  phone: string;
  leadTime: string;
  ytdSpend: string;
  rating: string;
}

interface PurchaseRequest {
  id: string;
  requester: string;
  department: string;
  items: string;
  estAmount: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

const INITIAL_SUPPLIERS: Supplier[] = [
  {
    id: 'SUP-01',
    initials: 'ME',
    name: 'M/S Mammun Enterprises',
    category: 'Industrial Packaging',
    city: 'Dhaka',
    phone: '+880 1711 402 890',
    leadTime: '2 days',
    ytdSpend: 'BDT 38,40,000',
    rating: '4.9 / 5',
  },
  {
    id: 'SUP-02',
    initials: 'TZ',
    name: 'TechZone Bangladesh',
    category: 'IT & Hardware',
    city: 'Dhaka',
    phone: '+880 1819 332 104',
    leadTime: '3 days',
    ytdSpend: 'BDT 29,60,000',
    rating: '4.8 / 5',
  },
  {
    id: 'SUP-03',
    initials: 'GS',
    name: 'Green Supply Co.',
    category: 'Office Electronics',
    city: 'Chattogram',
    phone: '+880 1912 774 510',
    leadTime: '4 days',
    ytdSpend: 'BDT 18,90,000',
    rating: '4.7 / 5',
  },
];

const INITIAL_PRS: PurchaseRequest[] = [
  {
    id: 'PR-2026-1184',
    requester: 'Arif Hossain',
    department: 'Inventory',
    items: '20x Thermal Barcode Printers',
    estAmount: 'BDT 3,50,000',
    status: 'Pending',
  },
  {
    id: 'PR-2026-1183',
    requester: 'Jahid Ahmed',
    department: 'IT',
    items: '10x Workstation Laptops (i5)',
    estAmount: 'BDT 7,50,000',
    status: 'Approved',
  },
];

const RFQ_QUOTES = [
  {
    supplier: 'TechZone Bangladesh',
    unitPrice: 'BDT 74,500',
    delivery: '2 days',
    warranty: '2 Years',
    recommended: true,
  },
  {
    supplier: 'Crown Tech Ltd.',
    unitPrice: 'BDT 76,000',
    delivery: '4 days',
    warranty: '1 Year',
    recommended: false,
  },
  {
    supplier: 'Green Supply Co.',
    unitPrice: 'BDT 75,800',
    delivery: '3 days',
    warranty: '2 Years',
    recommended: false,
  },
];

const GRN_INVOICES = [
  {
    grn: 'GRN-2026-092',
    po: 'PO-2026-0148',
    supplier: 'M/S Mammun Enterprises',
    amount: 'BDT 8,40,000',
    docType: 'Purchase Invoice',
  },
  {
    grn: 'GRN-2026-091',
    po: 'PO-2026-0147',
    supplier: 'Green Supply Co.',
    amount: 'BDT 3,12,000',
    docType: 'Partial GRN',
  },
  {
    grn: 'DN-2026-014',
    po: 'PO-2026-0142',
    supplier: 'Bismillah Imports',
    amount: '- BDT 24,000',
    docType: 'Debit Note (Damaged)',
  },
];

export default function SuppliersPage() {
  const [activeTab, setActiveTab] = useState<'suppliers' | 'requests' | 'rfq' | 'grn'>('suppliers');
  const [suppliers, setSuppliers] = useState<Supplier[]>(INITIAL_SUPPLIERS);
  const [prs, setPrs] = useState<PurchaseRequest[]>(INITIAL_PRS);
  const [selectedSupId, setSelectedSupId] = useState<string>('SUP-01');
  const [showSupModal, setShowSupModal] = useState(false);
  const [showPrModal, setShowPrModal] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const [supName, setSupName] = useState('');
  const [supCat, setSupCat] = useState('IT & Hardware');
  const [supCity, setSupCity] = useState('Dhaka');

  const [prItems, setPrItems] = useState('');
  const [prAmount, setPrAmount] = useState('1,80,000');

  const selectedSupplier = suppliers.find((s) => s.id === selectedSupId) ?? suppliers[0];

  const handleCreateSupplier = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supName.trim()) return;
    const nextNum = suppliers.length + 1;
    const initials = supName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0] ?? 'S')
      .join('')
      .toUpperCase();
    const created: Supplier = {
      id: `SUP-0${nextNum}`,
      initials,
      name: supName.trim(),
      category: supCat,
      city: supCity,
      phone: '+880 1700 112 233',
      leadTime: '3 days',
      ytdSpend: 'BDT 0',
      rating: 'New',
    };
    setSuppliers((prev) => [created, ...prev]);
    setSelectedSupId(created.id);
    setSupName('');
    setShowSupModal(false);
    setToastMsg(`Added supplier ${created.name}.`);
  };

  const handleCreatePr = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!prItems.trim()) return;
    const nextNum = 1185 + prs.length - INITIAL_PRS.length;
    const created: PurchaseRequest = {
      id: `PR-2026-${nextNum}`,
      requester: 'Ahmed Rahman',
      department: 'Operations',
      items: prItems.trim(),
      estAmount: `BDT ${prAmount}`,
      status: 'Pending',
    };
    setPrs((prev) => [created, ...prev]);
    setPrItems('');
    setShowPrModal(false);
    setToastMsg(`Created purchase request ${created.id}.`);
  };

  const handlePrAction = (id: string, status: 'Approved' | 'Rejected') => {
    setPrs((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
    setToastMsg(`${id} marked as ${status}.`);
  };

  return (
    <ErpShell searchPlaceholder="Search supplier, purchase request, RFQ, or GRN...">
      <nav className="erp-breadcrumb" aria-label="Breadcrumb">
        <Link href="/erp/procurement">Procurement</Link>
        <span aria-hidden="true">&gt;</span>
        <span>Suppliers, PR, RFQ &amp; GRN</span>
      </nav>

      <header className="erp-page-head">
        <div>
          <h1 className="erp-page-title">Suppliers, Purchase Requests, RFQ &amp; GRN</h1>
          <p className="erp-page-sub">
            Manage vendor profiles, internal purchase requests, quote comparisons, and debit notes.
          </p>
        </div>
        <div className="erp-page-actions">
          <button type="button" className="erp-btn" onClick={() => setShowPrModal(true)}>
            + Create PR
          </button>
          <button
            type="button"
            className="erp-btn erp-btn-primary"
            onClick={() => setShowSupModal(true)}
          >
            + Create Supplier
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

      <div className="erp-subtabs" role="tablist" aria-label="Supplier and procurement workflows">
        {(
          [
            { id: 'suppliers', label: 'Suppliers' },
            { id: 'requests', label: 'Purchase Requests' },
            { id: 'rfq', label: 'RFQ & Quote Comparison' },
            { id: 'grn', label: 'GRN & Debit Notes' },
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

      {activeTab === 'suppliers' && (
        <div className="erp-s3-grid-main">
          <div className="erp-card">
            <div className="erp-card-head">
              <h2 className="erp-card-title">Approved Supplier Directory</h2>
            </div>
            <div className="erp-table-wrap">
              <table className="erp-table">
                <thead>
                  <tr>
                    <th scope="col">ID</th>
                    <th scope="col">Supplier</th>
                    <th scope="col">Category</th>
                    <th scope="col">City</th>
                    <th scope="col">YTD Spend</th>
                    <th scope="col">Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {suppliers.map((s) => (
                    <tr
                      key={s.id}
                      className={selectedSupplier?.id === s.id ? 'erp-table-row-selected' : ''}
                    >
                      <td>
                        <button
                          type="button"
                          className="erp-row-trigger"
                          onClick={() => setSelectedSupId(s.id)}
                        >
                          {s.id}
                        </button>
                      </td>
                      <td>
                        <div className="erp-entity-cell">
                          <span className="erp-entity-avatar">{s.initials}</span>
                          <strong>{s.name}</strong>
                        </div>
                      </td>
                      <td>{s.category}</td>
                      <td>{s.city}</td>
                      <td>{s.ytdSpend}</td>
                      <td>
                        <span className="erp-badge erp-badge-success">{s.rating}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {selectedSupplier && (
            <aside className="erp-drawer-panel erp-s2-drawer-enter">
              <div className="erp-entity-cell">
                <span className="erp-entity-avatar-lg">{selectedSupplier.initials}</span>
                <div className="erp-entity-meta">
                  <strong>{selectedSupplier.name}</strong>
                  <small>
                    {selectedSupplier.id} • {selectedSupplier.category}
                  </small>
                </div>
              </div>
              <div className="erp-kv-list" style={{ marginTop: 14 }}>
                <div className="erp-kv-row">
                  <span>Location</span>
                  <strong>{selectedSupplier.city}, Bangladesh</strong>
                </div>
                <div className="erp-kv-row">
                  <span>Phone</span>
                  <strong>{selectedSupplier.phone}</strong>
                </div>
                <div className="erp-kv-row">
                  <span>Avg. Lead Time</span>
                  <strong>{selectedSupplier.leadTime}</strong>
                </div>
                <div className="erp-kv-row">
                  <span>YTD Spend</span>
                  <strong>{selectedSupplier.ytdSpend}</strong>
                </div>
              </div>
            </aside>
          )}
        </div>
      )}

      {activeTab === 'requests' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Purchase Requests (PR)</h2>
            <button
              type="button"
              className="erp-btn erp-btn-primary erp-btn-sm"
              onClick={() => setShowPrModal(true)}
            >
              + Create PR
            </button>
          </div>
          <div className="erp-list-stack">
            {prs.map((pr) => (
              <div key={pr.id} className="erp-leave-card">
                <div className="erp-leave-top">
                  <div>
                    <div className="erp-list-title">
                      {pr.id} • {pr.items}
                    </div>
                    <div className="erp-list-sub">
                      {pr.requester} ({pr.department}) • Est. {pr.estAmount}
                    </div>
                  </div>
                  <span
                    className={`erp-badge ${
                      pr.status === 'Approved'
                        ? 'erp-badge-success'
                        : pr.status === 'Rejected'
                          ? 'erp-badge-danger'
                          : 'erp-badge-warning'
                    }`}
                  >
                    {pr.status}
                  </span>
                </div>
                {pr.status === 'Pending' && (
                  <div className="erp-leave-actions">
                    <button
                      type="button"
                      className="erp-btn erp-btn-primary erp-btn-sm"
                      onClick={() => handlePrAction(pr.id, 'Approved')}
                    >
                      Approve PR
                    </button>
                    <button
                      type="button"
                      className="erp-btn erp-btn-danger erp-btn-sm"
                      onClick={() => handlePrAction(pr.id, 'Rejected')}
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'rfq' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <div>
              <h2 className="erp-card-title">RFQ-2026-041 • Workstation Laptops (10 Units)</h2>
              <p className="erp-page-sub">Side-by-side supplier quote comparison</p>
            </div>
          </div>
          <div className="erp-s3-three-col">
            {RFQ_QUOTES.map((q) => (
              <div key={q.supplier} className="erp-s3-bank-card">
                <div className="erp-s3-bank-head">
                  <strong>{q.supplier}</strong>
                  {q.recommended && <span className="erp-badge erp-badge-success">Best Value</span>}
                </div>
                <div className="erp-s3-bank-balance">{q.unitPrice}</div>
                <div className="erp-kv-list">
                  <div className="erp-kv-row">
                    <span>Delivery</span>
                    <strong>{q.delivery}</strong>
                  </div>
                  <div className="erp-kv-row">
                    <span>Warranty</span>
                    <strong>{q.warranty}</strong>
                  </div>
                </div>
                <button
                  type="button"
                  className={`erp-btn erp-btn-sm ${q.recommended ? 'erp-btn-primary' : ''}`}
                  onClick={() => setToastMsg(`Awarded RFQ-2026-041 to ${q.supplier}.`)}
                >
                  Convert to PO
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'grn' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Goods Receipts (GRN), Invoices &amp; Debit Notes</h2>
          </div>
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th scope="col">Document No.</th>
                  <th scope="col">PO Reference</th>
                  <th scope="col">Supplier</th>
                  <th scope="col">Type</th>
                  <th scope="col">Amount</th>
                </tr>
              </thead>
              <tbody>
                {GRN_INVOICES.map((g) => (
                  <tr key={g.grn}>
                    <td>
                      <span className="erp-code-pill">{g.grn}</span>
                    </td>
                    <td>{g.po}</td>
                    <td>{g.supplier}</td>
                    <td>{g.docType}</td>
                    <td>
                      <strong>{g.amount}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showSupModal && (
        <div
          className="erp-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sup-modal-title"
        >
          <button
            type="button"
            className="erp-modal-scrim"
            aria-label="Close modal"
            onClick={() => setShowSupModal(false)}
          />
          <form className="erp-modal-box" onSubmit={handleCreateSupplier}>
            <div className="erp-modal-head">
              <h2 id="sup-modal-title">Create Supplier</h2>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setShowSupModal(false)}
              >
                Close
              </button>
            </div>
            <div className="erp-form-grid">
              <label className="erp-form-field">
                <span>Supplier Name</span>
                <input
                  type="text"
                  required
                  value={supName}
                  onChange={(e) => setSupName(e.target.value)}
                  placeholder="e.g., Bengal Logistics & Supply"
                />
              </label>
              <label className="erp-form-field">
                <span>Category</span>
                <select value={supCat} onChange={(e) => setSupCat(e.target.value)}>
                  <option value="IT & Hardware">IT &amp; Hardware</option>
                  <option value="Industrial Packaging">Industrial Packaging</option>
                  <option value="Office Electronics">Office Electronics</option>
                </select>
              </label>
              <label className="erp-form-field">
                <span>City</span>
                <select value={supCity} onChange={(e) => setSupCity(e.target.value)}>
                  <option value="Dhaka">Dhaka</option>
                  <option value="Chattogram">Chattogram</option>
                  <option value="Sylhet">Sylhet</option>
                </select>
              </label>
            </div>
            <div className="erp-page-actions">
              <button type="submit" className="erp-btn erp-btn-primary">
                Save Supplier
              </button>
              <button type="button" className="erp-btn" onClick={() => setShowSupModal(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {showPrModal && (
        <div
          className="erp-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pr-req-title"
        >
          <button
            type="button"
            className="erp-modal-scrim"
            aria-label="Close modal"
            onClick={() => setShowPrModal(false)}
          />
          <form className="erp-modal-box" onSubmit={handleCreatePr}>
            <div className="erp-modal-head">
              <h2 id="pr-req-title">Create Purchase Request</h2>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setShowPrModal(false)}
              >
                Close
              </button>
            </div>
            <div className="erp-form-grid">
              <label className="erp-form-field">
                <span>Requested Items</span>
                <input
                  type="text"
                  required
                  value={prItems}
                  onChange={(e) => setPrItems(e.target.value)}
                  placeholder="e.g., 15x Wireless Barcode Scanners"
                />
              </label>
              <label className="erp-form-field">
                <span>Estimated Amount (BDT)</span>
                <input
                  type="text"
                  required
                  value={prAmount}
                  onChange={(e) => setPrAmount(e.target.value)}
                />
              </label>
            </div>
            <div className="erp-page-actions">
              <button type="submit" className="erp-btn erp-btn-primary">
                Submit PR
              </button>
              <button type="button" className="erp-btn" onClick={() => setShowPrModal(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </ErpShell>
  );
}
