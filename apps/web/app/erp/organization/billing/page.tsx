'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ErpShell } from '../../erp-shell';
import '../../erp-stage5-admin.css';

interface AddonItem {
  id: string;
  name: string;
  priceBdt: number;
  unit: string;
  enabled: boolean;
}

interface BillingTx {
  id: string;
  invoiceNo: string;
  date: string;
  method: string;
  amount: number;
  status: 'Paid' | 'Failed';
}

const INITIAL_ADDONS: AddonItem[] = [
  { id: 'ad1', name: 'E-commerce Storefront Sync', priceBdt: 1500, unit: 'month', enabled: true },
  {
    id: 'ad2',
    name: 'Extra 500 GB Document Storage',
    priceBdt: 1200,
    unit: 'month',
    enabled: false,
  },
  {
    id: 'ad3',
    name: 'SMS & WhatsApp Transactional Pack',
    priceBdt: 800,
    unit: '1,000 msgs',
    enabled: true,
  },
  {
    id: 'ad4',
    name: 'Dedicated Priority SLA Support',
    priceBdt: 3500,
    unit: 'month',
    enabled: false,
  },
];

const INITIAL_TXS: BillingTx[] = [
  {
    id: 'TX-9012',
    invoiceNo: 'INV-2026-011',
    date: 'Nov 30, 2026',
    method: 'Visa •••• 4321',
    amount: 7500,
    status: 'Paid',
  },
  {
    id: 'TX-9011',
    invoiceNo: 'INV-2026-010',
    date: 'Oct 30, 2026',
    method: 'bKash Merchant',
    amount: 7500,
    status: 'Paid',
  },
  {
    id: 'TX-9010',
    invoiceNo: 'INV-2026-009B',
    date: 'Oct 15, 2026',
    method: 'Visa •••• 4321',
    amount: 1500,
    status: 'Failed',
  },
];

export default function OrganizationBillingPage() {
  const [activeTab, setActiveTab] = useState<
    'Module Add-ons' | 'Transactions & Invoices' | 'Billing Contacts & Tax' | 'Renewal & Retry'
  >('Module Add-ons');
  const [addons, setAddons] = useState<AddonItem[]>(INITIAL_ADDONS);
  const [txs, setTxs] = useState<BillingTx[]>(INITIAL_TXS);
  const [invoiceModal, setInvoiceModal] = useState<BillingTx | null>(null);
  const [billingName, setBillingName] = useState('Md. Faisal Karim');
  const [billingEmail, setBillingEmail] = useState('billing@abctrading.com');
  const [taxAddress, setTaxAddress] = useState('123 Mirpur Road, Dhaka-1216 • BIN: 001234567-0101');
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  return (
    <ErpShell searchPlaceholder="Search add-ons, invoices, transactions...">
      <div className="erp-breadcrumb">
        <Link href="/erp/organization/subscription">Subscription</Link>
        <span>›</span>
        <span>Billing &amp; Add-ons</span>
      </div>

      <div className="erp-page-header">
        <div>
          <h1 className="erp-page-title">Organization Billing, Add-ons &amp; Tax</h1>
          <p className="erp-page-sub">
            Manage module add-ons, inspect invoice details, update tax address and retry failed
            payments.
          </p>
        </div>
      </div>

      <div className="erp-subtabs" role="tablist" aria-label="Billing detail tabs">
        {(
          [
            'Module Add-ons',
            'Transactions & Invoices',
            'Billing Contacts & Tax',
            'Renewal & Retry',
          ] as const
        ).map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            className={`erp-subtab ${activeTab === tab ? 'erp-subtab-active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'Module Add-ons' ? (
        <section className="erp-addon-grid" aria-label="Module add-ons">
          {addons.map((addon) => (
            <article
              key={addon.id}
              className={`erp-addon-card ${addon.enabled ? 'erp-addon-card-active' : ''}`}
            >
              <div>
                <div className="erp-card-head" style={{ marginBottom: '6px' }}>
                  <h2 className="erp-card-title">{addon.name}</h2>
                  <span
                    className={`erp-badge ${addon.enabled ? 'erp-badge-success' : 'erp-badge-neutral'}`}
                  >
                    {addon.enabled ? 'Active' : 'Available'}
                  </span>
                </div>
                <div className="erp-kpi-value">
                  BDT {addon.priceBdt.toLocaleString('en-IN')}{' '}
                  <span className="erp-list-sub">/ {addon.unit}</span>
                </div>
              </div>
              <button
                type="button"
                className={`erp-btn erp-btn-sm ${addon.enabled ? '' : 'erp-btn-primary'}`}
                onClick={() => {
                  setAddons((prev) =>
                    prev.map((a) => (a.id === addon.id ? { ...a, enabled: !a.enabled } : a)),
                  );
                  notify(`${addon.enabled ? 'Disabled' : 'Enabled'} ${addon.name}`);
                }}
              >
                {addon.enabled ? 'Remove Add-on' : 'Enable Add-on'}
              </button>
            </article>
          ))}
        </section>
      ) : null}

      {activeTab === 'Transactions & Invoices' ? (
        <section className="erp-card" aria-label="Payment transactions">
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Transaction ID</th>
                  <th>Invoice</th>
                  <th>Date</th>
                  <th>Method</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {txs.map((tx) => (
                  <tr key={tx.id}>
                    <td>
                      <strong>{tx.id}</strong>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="erp-row-trigger"
                        onClick={() => setInvoiceModal(tx)}
                      >
                        {tx.invoiceNo}
                      </button>
                    </td>
                    <td>{tx.date}</td>
                    <td>{tx.method}</td>
                    <td>
                      <strong>BDT {tx.amount.toLocaleString('en-IN')}</strong>
                    </td>
                    <td>
                      <span
                        className={`erp-badge ${tx.status === 'Paid' ? 'erp-badge-success' : 'erp-badge-danger'}`}
                      >
                        {tx.status}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="erp-btn erp-btn-sm"
                        onClick={() => setInvoiceModal(tx)}
                      >
                        View Invoice
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {activeTab === 'Billing Contacts & Tax' ? (
        <section className="erp-card" aria-label="Billing contacts and tax address">
          <div className="erp-form-grid">
            <label className="erp-form-field">
              <span>Billing Contact Name</span>
              <input
                type="text"
                className="erp-input"
                value={billingName}
                onChange={(e) => setBillingName(e.target.value)}
              />
            </label>
            <label className="erp-form-field">
              <span>Billing Email</span>
              <input
                type="email"
                className="erp-input"
                value={billingEmail}
                onChange={(e) => setBillingEmail(e.target.value)}
              />
            </label>
            <label className="erp-form-field erp-form-field-full">
              <span>Registered Tax / BIN Address</span>
              <input
                type="text"
                className="erp-input"
                value={taxAddress}
                onChange={(e) => setTaxAddress(e.target.value)}
              />
            </label>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '14px' }}>
            <button
              type="button"
              className="erp-btn erp-btn-primary"
              onClick={() => notify('Updated billing contact & tax address')}
            >
              Save Billing Info
            </button>
          </div>
        </section>
      ) : null}

      {activeTab === 'Renewal & Retry' ? (
        <section className="erp-card" aria-label="Renewal and failed payment retry">
          <div className="erp-list-stack">
            {txs.filter((t) => t.status === 'Failed').length === 0 ? (
              <div
                className="erp-list-row"
                style={{ background: '#e6f6ef', borderColor: '#bfe6d4' }}
              >
                <strong style={{ color: '#066d45' }}>
                  All subscription payments are up to date!
                </strong>
              </div>
            ) : (
              txs
                .filter((t) => t.status === 'Failed')
                .map((tx) => (
                  <div key={tx.id} className="erp-list-row">
                    <div>
                      <div className="erp-list-title">Failed Charge: {tx.invoiceNo}</div>
                      <div className="erp-list-sub">
                        {tx.date} • {tx.method} • BDT {tx.amount.toLocaleString('en-IN')}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="erp-btn erp-btn-sm erp-btn-primary"
                      onClick={() => {
                        setTxs((prev) =>
                          prev.map((x) => (x.id === tx.id ? { ...x, status: 'Paid' } : x)),
                        );
                        notify(`Retried and paid ${tx.invoiceNo}`);
                      }}
                    >
                      Retry Payment Now
                    </button>
                  </div>
                ))
            )}
          </div>
        </section>
      ) : null}

      {invoiceModal ? (
        <div className="erp-modal-backdrop">
          <section className="erp-modal" aria-label="Invoice details">
            <div className="erp-card-head" style={{ marginBottom: 0 }}>
              <div>
                <h2 className="erp-card-title">Invoice {invoiceModal.invoiceNo}</h2>
                <div className="erp-list-sub">
                  {invoiceModal.date} • {invoiceModal.id}
                </div>
              </div>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setInvoiceModal(null)}
              >
                Close
              </button>
            </div>
            <div className="erp-kv-list">
              <div className="erp-kv-row">
                <span>Billed To</span>
                <strong>ABC Trading Ltd.</strong>
              </div>
              <div className="erp-kv-row">
                <span>Tax Address</span>
                <strong>{taxAddress}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Payment Method</span>
                <strong>{invoiceModal.method}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Amount</span>
                <strong>BDT {invoiceModal.amount.toLocaleString('en-IN')}</strong>
              </div>
            </div>
            <button
              type="button"
              className="erp-btn erp-btn-primary erp-btn-full"
              onClick={() => setInvoiceModal(null)}
            >
              Done
            </button>
          </section>
        </div>
      ) : null}

      {toast ? (
        <div className="erp-toast" role="status" aria-live="polite">
          {toast}
        </div>
      ) : null}
    </ErpShell>
  );
}
