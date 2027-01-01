'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ErpShell } from '../../erp-shell';
import '../../erp.css';
import '../../erp-modules.css';
import '../../erp-stage2-fin.css';
import '../../erp-stage4-core.css';

interface BatchLot {
  batchNo: string;
  product: string;
  warehouse: string;
  qty: number;
  mfgDate: string;
  expiryDate: string;
  status: 'Healthy' | 'Expiring Soon' | 'Quarantined';
}

const INITIAL_BATCHES: BatchLot[] = [
  {
    batchNo: 'BCH-26-081',
    product: 'Thermal Printer Paper (80mm)',
    warehouse: 'Dhaka Central Hub',
    qty: 1400,
    mfgDate: 'Sep 10, 2026',
    expiryDate: 'Sep 10, 2028',
    status: 'Healthy',
  },
  {
    batchNo: 'BCH-26-064',
    product: 'Toner Cartridge (HP 85A)',
    warehouse: 'Chattogram Depot',
    qty: 85,
    mfgDate: 'Jan 15, 2025',
    expiryDate: 'Dec 28, 2026',
    status: 'Expiring Soon',
  },
  {
    batchNo: 'BCH-26-052',
    product: 'UPS Lead-Acid Battery 12V',
    warehouse: 'Head Office Store',
    qty: 18,
    mfgDate: 'Nov 01, 2024',
    expiryDate: 'Nov 30, 2026',
    status: 'Quarantined',
  },
];

const SERIAL_ITEMS = [
  {
    serial: 'SN-LAP-99401',
    product: 'Laptop 15.6" (i5, 16GB)',
    warehouse: 'Dhaka Central Hub',
    warranty: 'Nov 2028',
    state: 'In Stock',
  },
  {
    serial: 'SN-LAP-99402',
    product: 'Laptop 15.6" (i5, 16GB)',
    warehouse: 'Delivered (SO-2026-0148)',
    warranty: 'Nov 2028',
    state: 'Sold',
  },
  {
    serial: 'SN-MON-44210',
    product: 'Monitor 24" FHD',
    warehouse: 'Chattogram Depot',
    warranty: 'Oct 2028',
    state: 'In Stock',
  },
];

export default function InventoryTrackingPage() {
  const [activeTab, setActiveTab] = useState<'batches' | 'serials' | 'expiry' | 'settings'>(
    'batches',
  );
  const [batches, setBatches] = useState<BatchLot[]>(INITIAL_BATCHES);
  const [serialQuery, setSerialQuery] = useState('');
  const [valuationMethod, setValuationMethod] = useState<'FIFO' | 'Weighted Average'>('FIFO');
  const [toastMsg, setToastMsg] = useState('');

  const filteredSerials = useMemo(() => {
    const q = serialQuery.trim().toLowerCase();
    return SERIAL_ITEMS.filter(
      (s) => !q || s.serial.toLowerCase().includes(q) || s.product.toLowerCase().includes(q),
    );
  }, [serialQuery]);

  const handleQuarantine = (batchNo: string) => {
    setBatches((prev) =>
      prev.map((b) => (b.batchNo === batchNo ? { ...b, status: 'Quarantined' } : b)),
    );
    setToastMsg(`Batch ${batchNo} moved to Quarantine.`);
  };

  return (
    <ErpShell searchPlaceholder="Search batch number, serial number, or product...">
      <nav className="erp-breadcrumb" aria-label="Breadcrumb">
        <Link href="/erp/inventory">Inventory</Link>
        <span aria-hidden="true">&gt;</span>
        <span>Batch, Serial &amp; Expiry Tracking</span>
      </nav>

      <header className="erp-page-head">
        <div>
          <h1 className="erp-page-title">Batch, Serial, Expiry Alerts &amp; Valuation Settings</h1>
          <p className="erp-page-sub">
            Trace lot numbers, look up warranty serials, quarantine expiring stock, and configure
            FIFO.
          </p>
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

      <div className="erp-subtabs" role="tablist" aria-label="Inventory tracking tabs">
        {(
          [
            { id: 'batches', label: 'Batch & Lot Tracking' },
            { id: 'serials', label: 'Serial Number Lookup' },
            { id: 'expiry', label: 'Expiry Alerts & Quarantine' },
            { id: 'settings', label: 'Valuation Settings' },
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

      {activeTab === 'batches' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Batch &amp; Lot Register</h2>
          </div>
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th scope="col">Batch No.</th>
                  <th scope="col">Product</th>
                  <th scope="col">Warehouse</th>
                  <th scope="col">Qty</th>
                  <th scope="col">Expiry Date</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {batches.map((b) => (
                  <tr key={b.batchNo}>
                    <td>
                      <span className="erp-code-pill">{b.batchNo}</span>
                    </td>
                    <td>
                      <strong>{b.product}</strong>
                    </td>
                    <td>{b.warehouse}</td>
                    <td>{b.qty}</td>
                    <td>{b.expiryDate}</td>
                    <td>
                      <span
                        className={`erp-badge ${
                          b.status === 'Healthy'
                            ? 'erp-badge-success'
                            : b.status === 'Expiring Soon'
                              ? 'erp-badge-warning'
                              : 'erp-badge-danger'
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'serials' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Serial Number &amp; Warranty Lookup</h2>
          </div>
          <div className="erp-filter-bar">
            <div className="erp-filter-search">
              <input
                type="search"
                className="erp-input"
                value={serialQuery}
                onChange={(e) => setSerialQuery(e.target.value)}
                placeholder="Enter serial number (e.g., SN-LAP-99401)..."
                aria-label="Search serial numbers"
              />
            </div>
          </div>
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th scope="col">Serial No.</th>
                  <th scope="col">Product</th>
                  <th scope="col">Location / Order</th>
                  <th scope="col">Warranty Until</th>
                  <th scope="col">State</th>
                </tr>
              </thead>
              <tbody>
                {filteredSerials.map((s) => (
                  <tr key={s.serial}>
                    <td>
                      <span className="erp-code-pill">{s.serial}</span>
                    </td>
                    <td>
                      <strong>{s.product}</strong>
                    </td>
                    <td>{s.warehouse}</td>
                    <td>{s.warranty}</td>
                    <td>
                      <span
                        className={`erp-badge ${s.state === 'In Stock' ? 'erp-badge-success' : 'erp-badge-info'}`}
                      >
                        {s.state}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'expiry' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Expiry Alerts &amp; Quarantine Control</h2>
          </div>
          <div className="erp-list-stack">
            {batches
              .filter((b) => b.status !== 'Healthy')
              .map((b) => (
                <div key={b.batchNo} className="erp-leave-card">
                  <div className="erp-leave-top">
                    <div>
                      <div className="erp-list-title">
                        {b.batchNo} • {b.product}
                      </div>
                      <div className="erp-list-sub">
                        {b.warehouse} • {b.qty} units • Expires {b.expiryDate}
                      </div>
                    </div>
                    <span
                      className={`erp-badge ${b.status === 'Quarantined' ? 'erp-badge-danger' : 'erp-badge-warning'}`}
                    >
                      {b.status}
                    </span>
                  </div>
                  {b.status === 'Expiring Soon' && (
                    <div className="erp-leave-actions">
                      <button
                        type="button"
                        className="erp-btn erp-btn-danger erp-btn-sm"
                        onClick={() => handleQuarantine(b.batchNo)}
                      >
                        Move to Quarantine
                      </button>
                    </div>
                  )}
                </div>
              ))}
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Inventory Costing &amp; Valuation Method</h2>
            <button
              type="button"
              className="erp-btn erp-btn-primary erp-btn-sm"
              onClick={() => setToastMsg(`Saved valuation method: ${valuationMethod}.`)}
            >
              Save Settings
            </button>
          </div>
          <div className="erp-s4-two-col">
            {(['FIFO', 'Weighted Average'] as const).map((method) => (
              <button
                key={method}
                type="button"
                className={`erp-s4-radio-card ${valuationMethod === method ? 'is-selected' : ''}`}
                onClick={() => setValuationMethod(method)}
              >
                <strong>{method}</strong>
                <span className="erp-list-sub">
                  {method === 'FIFO'
                    ? 'First-In, First-Out — recommended for batch & expiry-controlled stock.'
                    : 'Moving average cost recalculated on every goods receipt.'}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </ErpShell>
  );
}
