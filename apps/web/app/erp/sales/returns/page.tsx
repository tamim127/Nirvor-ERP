'use client';

import Link from 'next/link';
import { type FormEvent, useState } from 'react';
import { ErpShell } from '../../erp-shell';
import '../../erp.css';
import '../../erp-modules.css';
import '../../erp-stage2-fin.css';
import '../../erp-stage5-fin.css';

interface CreditNote {
  id: string;
  orderId: string;
  customer: string;
  reason: string;
  amount: string;
  status: 'Issued' | 'Applied';
}

const FULFILLMENT_QUEUE = [
  {
    so: 'SO-2026-0148',
    customer: 'Rupayan Group',
    warehouse: 'Dhaka Central Hub',
    items: '30 pcs',
    stage: 'Packed & Ready',
  },
  {
    so: 'SO-2026-0147',
    customer: 'Green Agro Ltd.',
    warehouse: 'Dhaka Branch',
    items: '30 pcs',
    stage: 'In Transit',
  },
  {
    so: 'SO-2026-0146',
    customer: 'Metro Food & Beverage',
    warehouse: 'Chattogram Depot',
    items: '100 pcs',
    stage: 'Picking',
  },
];

const DELIVERY_NOTES = [
  {
    challan: 'DN-2026-312',
    so: 'SO-2026-0148',
    customer: 'Rupayan Group',
    driver: 'Kamal Uddin (DHK-GA-14-8821)',
    date: 'Nov 30, 2026',
  },
  {
    challan: 'DN-2026-311',
    so: 'SO-2026-0147',
    customer: 'Green Agro Ltd.',
    driver: 'Rafiq Mia (DHK-TA-11-4029)',
    date: 'Nov 29, 2026',
  },
];

const INITIAL_CREDITS: CreditNote[] = [
  {
    id: 'CN-2026-044',
    orderId: 'SO-2026-0142',
    customer: 'Delta Pharma',
    reason: 'Damaged outer packaging (2 units)',
    amount: 'BDT 37,000',
    status: 'Applied',
  },
  {
    id: 'CN-2026-043',
    orderId: 'SO-2026-0139',
    customer: 'Apex Textiles',
    reason: 'Model specification swap',
    amount: 'BDT 18,500',
    status: 'Issued',
  },
];

const PAYMENT_ALLOCATIONS = [
  {
    receipt: 'RV-2026-0218',
    customer: 'Rupayan Group',
    invoice: 'SI-2026-0412',
    amount: 'BDT 9,00,000',
    allocated: '100%',
  },
  {
    receipt: 'RV-2026-0217',
    customer: 'Delta Pharma',
    invoice: 'SI-2026-0409',
    amount: 'BDT 5,40,000',
    allocated: '100%',
  },
];

export default function SalesReturnsPage() {
  const [activeTab, setActiveTab] = useState<'fulfillment' | 'delivery' | 'returns' | 'allocation'>(
    'fulfillment',
  );
  const [credits, setCredits] = useState<CreditNote[]>(INITIAL_CREDITS);
  const [showCreditModal, setShowCreditModal] = useState(false);
  const [showChallanModal, setShowChallanModal] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const [cnOrder, setCnOrder] = useState('SO-2026-0147');
  const [cnCustomer, setCnCustomer] = useState('Green Agro Ltd.');
  const [cnReason, setCnReason] = useState('Defective unit return');
  const [cnAmount, setCnAmount] = useState('18,500');

  const handleIssueCredit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextNum = 45 + credits.length - INITIAL_CREDITS.length;
    const created: CreditNote = {
      id: `CN-2026-0${nextNum}`,
      orderId: cnOrder,
      customer: cnCustomer,
      reason: cnReason,
      amount: `BDT ${cnAmount}`,
      status: 'Issued',
    };
    setCredits((prev) => [created, ...prev]);
    setShowCreditModal(false);
    setToastMsg(`Issued Credit Note ${created.id} for ${created.customer}.`);
  };

  return (
    <ErpShell searchPlaceholder="Search sales order, challan, credit note, or receipt...">
      <nav className="erp-breadcrumb" aria-label="Breadcrumb">
        <Link href="/erp/sales">Sales &amp; CRM</Link>
        <span aria-hidden="true">&gt;</span>
        <span>Fulfillment, Delivery &amp; Returns</span>
      </nav>

      <header className="erp-page-head">
        <div>
          <h1 className="erp-page-title">Fulfillment, Delivery Notes, Returns &amp; Allocation</h1>
          <p className="erp-page-sub">
            Dispatch delivery challans, issue Mushak credit notes, and allocate customer payments.
          </p>
        </div>
        <div className="erp-page-actions">
          <button type="button" className="erp-btn" onClick={() => setShowChallanModal(true)}>
            Print Challan
          </button>
          <button
            type="button"
            className="erp-btn erp-btn-primary"
            onClick={() => setShowCreditModal(true)}
          >
            + Issue Credit Note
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

      <div className="erp-subtabs" role="tablist" aria-label="Sales fulfillment sections">
        {(
          [
            { id: 'fulfillment', label: 'Fulfillment Queue' },
            { id: 'delivery', label: 'Delivery Notes (Challan)' },
            { id: 'returns', label: 'Sales Returns & Credit Notes' },
            { id: 'allocation', label: 'Payment Allocation' },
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

      {activeTab === 'fulfillment' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Order Fulfillment Queue</h2>
          </div>
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th scope="col">Order No.</th>
                  <th scope="col">Customer</th>
                  <th scope="col">Warehouse</th>
                  <th scope="col">Quantity</th>
                  <th scope="col">Stage</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {FULFILLMENT_QUEUE.map((f) => (
                  <tr key={f.so}>
                    <td>
                      <span className="erp-code-pill">{f.so}</span>
                    </td>
                    <td>
                      <strong>{f.customer}</strong>
                    </td>
                    <td>{f.warehouse}</td>
                    <td>{f.items}</td>
                    <td>
                      <span className="erp-badge erp-badge-info">{f.stage}</span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="erp-btn erp-btn-sm"
                        onClick={() => setShowChallanModal(true)}
                      >
                        Challan
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'delivery' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Delivery Notes (Mushak Challan)</h2>
            <button
              type="button"
              className="erp-btn erp-btn-primary erp-btn-sm"
              onClick={() => setShowChallanModal(true)}
            >
              Preview Challan
            </button>
          </div>
          <div className="erp-list-stack">
            {DELIVERY_NOTES.map((d) => (
              <div key={d.challan} className="erp-list-row">
                <div>
                  <div className="erp-list-title">
                    {d.challan} • {d.customer} ({d.so})
                  </div>
                  <div className="erp-list-sub">
                    {d.driver} • {d.date}
                  </div>
                </div>
                <button
                  type="button"
                  className="erp-btn erp-btn-sm"
                  onClick={() => setShowChallanModal(true)}
                >
                  Print
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'returns' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Sales Returns &amp; Credit Notes</h2>
            <button
              type="button"
              className="erp-btn erp-btn-primary erp-btn-sm"
              onClick={() => setShowCreditModal(true)}
            >
              + Issue Credit Note
            </button>
          </div>
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th scope="col">Credit Note</th>
                  <th scope="col">Order</th>
                  <th scope="col">Customer</th>
                  <th scope="col">Reason</th>
                  <th scope="col">Amount</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {credits.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <span className="erp-code-pill">{c.id}</span>
                    </td>
                    <td>{c.orderId}</td>
                    <td>
                      <strong>{c.customer}</strong>
                    </td>
                    <td>{c.reason}</td>
                    <td>
                      <strong>{c.amount}</strong>
                    </td>
                    <td>
                      <span
                        className={`erp-badge ${c.status === 'Applied' ? 'erp-badge-success' : 'erp-badge-info'}`}
                      >
                        {c.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'allocation' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Customer Payment Allocation</h2>
          </div>
          <div className="erp-list-stack">
            {PAYMENT_ALLOCATIONS.map((pa) => (
              <div key={pa.receipt} className="erp-list-row">
                <div>
                  <div className="erp-list-title">
                    {pa.receipt} → {pa.invoice} ({pa.customer})
                  </div>
                  <div className="erp-list-sub">Allocated: {pa.allocated}</div>
                </div>
                <strong className="erp-tabular">{pa.amount}</strong>
              </div>
            ))}
          </div>
        </div>
      )}

      {showCreditModal && (
        <div
          className="erp-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cn-modal-title"
        >
          <button
            type="button"
            className="erp-modal-scrim"
            aria-label="Close modal"
            onClick={() => setShowCreditModal(false)}
          />
          <form className="erp-modal-box" onSubmit={handleIssueCredit}>
            <div className="erp-modal-head">
              <h2 id="cn-modal-title">Issue Sales Credit Note</h2>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setShowCreditModal(false)}
              >
                Close
              </button>
            </div>
            <div className="erp-form-grid">
              <label className="erp-form-field">
                <span>Sales Order</span>
                <input
                  type="text"
                  required
                  value={cnOrder}
                  onChange={(e) => setCnOrder(e.target.value)}
                />
              </label>
              <label className="erp-form-field">
                <span>Customer</span>
                <input
                  type="text"
                  required
                  value={cnCustomer}
                  onChange={(e) => setCnCustomer(e.target.value)}
                />
              </label>
              <label className="erp-form-field">
                <span>Return Reason</span>
                <input
                  type="text"
                  required
                  value={cnReason}
                  onChange={(e) => setCnReason(e.target.value)}
                />
              </label>
              <label className="erp-form-field">
                <span>Credit Amount (BDT)</span>
                <input
                  type="text"
                  required
                  value={cnAmount}
                  onChange={(e) => setCnAmount(e.target.value)}
                />
              </label>
            </div>
            <div className="erp-page-actions">
              <button type="submit" className="erp-btn erp-btn-primary">
                Issue Credit Note
              </button>
              <button type="button" className="erp-btn" onClick={() => setShowCreditModal(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {showChallanModal && (
        <div
          className="erp-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ch-modal-title"
        >
          <button
            type="button"
            className="erp-modal-scrim"
            aria-label="Close modal"
            onClick={() => setShowChallanModal(false)}
          />
          <div className="erp-modal-box">
            <div className="erp-modal-head">
              <h2 id="ch-modal-title">Delivery Challan Preview</h2>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setShowChallanModal(false)}
              >
                Close
              </button>
            </div>
            <div className="erp-s5-challan-box">
              <strong>ABC Trading Ltd. • Delivery Challan DN-2026-312</strong>
              <div className="erp-kv-list">
                <div className="erp-kv-row">
                  <span>Recipient</span>
                  <strong>Rupayan Group, Gulshan Ave</strong>
                </div>
                <div className="erp-kv-row">
                  <span>Order Ref</span>
                  <strong>SO-2026-0148</strong>
                </div>
                <div className="erp-kv-row">
                  <span>Total Packages</span>
                  <strong>30 Cartons</strong>
                </div>
              </div>
            </div>
            <div className="erp-page-actions">
              <button
                type="button"
                className="erp-btn erp-btn-primary"
                onClick={() => {
                  setShowChallanModal(false);
                  setToastMsg('Sent Delivery Challan DN-2026-312 to print.');
                }}
              >
                Print Challan
              </button>
            </div>
          </div>
        </div>
      )}
    </ErpShell>
  );
}
