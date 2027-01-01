'use client';

import Link from 'next/link';
import { type FormEvent, useState } from 'react';
import { ErpShell } from '../../erp-shell';
import '../../erp.css';
import '../../erp-modules.css';
import '../../erp-stage2-fin.css';
import '../../erp-stage3-fin.css';

interface PosReceipt {
  id: string;
  time: string;
  cashier: string;
  paymentMethod: 'Cash' | 'bKash' | 'Card';
  total: string;
  vat: string;
  status: 'Completed' | 'Refunded';
}

const INITIAL_RECEIPTS: PosReceipt[] = [
  {
    id: 'POS-9048',
    time: '11:42 AM',
    cashier: 'Sharmin Akter',
    paymentMethod: 'bKash',
    total: 'BDT 18,500',
    vat: 'BDT 2,413',
    status: 'Completed',
  },
  {
    id: 'POS-9047',
    time: '11:18 AM',
    cashier: 'Sharmin Akter',
    paymentMethod: 'Card',
    total: 'BDT 75,000',
    vat: 'BDT 9,782',
    status: 'Completed',
  },
  {
    id: 'POS-9046',
    time: '10:55 AM',
    cashier: 'Jahid Ahmed',
    paymentMethod: 'Cash',
    total: 'BDT 4,200',
    vat: 'BDT 548',
    status: 'Completed',
  },
  {
    id: 'POS-9045',
    time: '10:12 AM',
    cashier: 'Jahid Ahmed',
    paymentMethod: 'Cash',
    total: 'BDT 3,200',
    vat: 'BDT 417',
    status: 'Refunded',
  },
];

const CASH_DRAWER_LOG = [
  {
    time: '09:00 AM',
    event: 'Shift Opening Float',
    actor: 'Sharmin Akter',
    amount: '+ BDT 15,000',
  },
  {
    time: '10:55 AM',
    event: 'Cash Sale (POS-9046)',
    actor: 'Jahid Ahmed',
    amount: '+ BDT 4,200',
  },
  {
    time: '10:12 AM',
    event: 'Cash Refund (POS-9045)',
    actor: 'Jahid Ahmed',
    amount: '- BDT 3,200',
  },
];

export default function PosRegistersPage() {
  const [registerOpen, setRegisterOpen] = useState(true);
  const [receipts, setReceipts] = useState<PosReceipt[]>(INITIAL_RECEIPTS);
  const [selectedReceiptId, setSelectedReceiptId] = useState<string>('POS-9048');
  const [showShiftModal, setShowShiftModal] = useState(false);
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const [refundId, setRefundId] = useState('POS-9046');
  const [refundReason, setRefundReason] = useState('Customer exchange / defective item');

  const selectedReceipt = receipts.find((r) => r.id === selectedReceiptId) ?? receipts[0];

  const handleToggleShift = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setRegisterOpen((prev) => !prev);
    setShowShiftModal(false);
    setToastMsg(
      registerOpen
        ? 'Shift closed and Z-Report posted to Accounting.'
        : 'New POS register shift opened with BDT 15,000 float.',
    );
  };

  const handleRefund = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setReceipts((prev) => prev.map((r) => (r.id === refundId ? { ...r, status: 'Refunded' } : r)));
    setShowRefundModal(false);
    setToastMsg(`Processed return & refund for ${refundId}.`);
  };

  return (
    <ErpShell searchPlaceholder="Search POS receipt ID, cashier, or payment method...">
      <nav className="erp-breadcrumb" aria-label="Breadcrumb">
        <Link href="/erp/pos">Point of Sale</Link>
        <span aria-hidden="true">&gt;</span>
        <span>POS Registers &amp; Shifts</span>
      </nav>

      <header className="erp-page-head">
        <div>
          <h1 className="erp-page-title">POS Registers, Shift Closing &amp; Returns</h1>
          <p className="erp-page-sub">
            Manage counter shifts, cash drawer reconciliation, receipt reprints, and refunds.
          </p>
        </div>
        <div className="erp-page-actions">
          <button type="button" className="erp-btn" onClick={() => setShowRefundModal(true)}>
            Process Return / Refund
          </button>
          <button
            type="button"
            className="erp-btn erp-btn-primary"
            onClick={() => setShowShiftModal(true)}
          >
            {registerOpen ? 'Close Shift (Z-Report)' : 'Open Register Shift'}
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

      {/* 4 Shift KPIs */}
      <section className="erp-kpi-grid-4" aria-label="Shift summary metrics">
        <div className="erp-kpi-card">
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Register Status</div>
            <div className="erp-kpi-value">{registerOpen ? 'Open (Counter 1)' : 'Closed'}</div>
            <div className="erp-kpi-trend">Dhaka Flagship Outlet</div>
          </div>
        </div>
        <div className="erp-kpi-card">
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Shift Gross Sales</div>
            <div className="erp-kpi-value">BDT 1,00,900</div>
            <div className="erp-kpi-trend">4 receipts today</div>
          </div>
        </div>
        <div className="erp-kpi-card">
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Expected Cash Drawer</div>
            <div className="erp-kpi-value">BDT 16,000</div>
            <div className="erp-kpi-trend">Float BDT 15,000</div>
          </div>
        </div>
        <div className="erp-kpi-card">
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Digital (bKash / Card)</div>
            <div className="erp-kpi-value">BDT 93,500</div>
            <div className="erp-kpi-trend">Auto-settled</div>
          </div>
        </div>
      </section>

      <div className="erp-s3-grid-main">
        <div className="erp-s2-stack">
          <div className="erp-card">
            <div className="erp-card-head">
              <h2 className="erp-card-title">Receipt History</h2>
            </div>
            <div className="erp-table-wrap">
              <table className="erp-table">
                <thead>
                  <tr>
                    <th scope="col">Receipt No.</th>
                    <th scope="col">Time</th>
                    <th scope="col">Cashier</th>
                    <th scope="col">Payment</th>
                    <th scope="col">Total</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {receipts.map((rec) => (
                    <tr
                      key={rec.id}
                      className={selectedReceipt?.id === rec.id ? 'erp-table-row-selected' : ''}
                    >
                      <td>
                        <button
                          type="button"
                          className="erp-row-trigger"
                          onClick={() => setSelectedReceiptId(rec.id)}
                        >
                          {rec.id}
                        </button>
                      </td>
                      <td>{rec.time}</td>
                      <td>{rec.cashier}</td>
                      <td>{rec.paymentMethod}</td>
                      <td>
                        <strong>{rec.total}</strong>
                      </td>
                      <td>
                        <span
                          className={`erp-badge ${rec.status === 'Completed' ? 'erp-badge-success' : 'erp-badge-danger'}`}
                        >
                          {rec.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="erp-card">
            <div className="erp-card-head">
              <h2 className="erp-card-title">Cash Drawer Log</h2>
            </div>
            <div className="erp-list-stack">
              {CASH_DRAWER_LOG.map((log) => (
                <div key={`${log.time}-${log.event}`} className="erp-list-row">
                  <div>
                    <div className="erp-list-title">{log.event}</div>
                    <div className="erp-list-sub">
                      {log.time} • {log.actor}
                    </div>
                  </div>
                  <strong className="erp-tabular">{log.amount}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Receipt Details & Reprint Drawer */}
        {selectedReceipt && (
          <aside className="erp-drawer-panel erp-s2-drawer-enter">
            <div className="erp-card-head">
              <h2 className="erp-card-title">Receipt Details</h2>
              <span
                className={`erp-badge ${selectedReceipt.status === 'Completed' ? 'erp-badge-success' : 'erp-badge-danger'}`}
              >
                {selectedReceipt.status}
              </span>
            </div>
            <div className="erp-s3-receipt-box">
              <div className="erp-s3-receipt-center">
                <strong>ABC Trading Ltd. • POS Counter 1</strong>
                <div className="erp-list-sub">Mushak-6.3 • {selectedReceipt.id}</div>
              </div>
              <div className="erp-kv-list">
                <div className="erp-kv-row">
                  <span>Cashier</span>
                  <strong>{selectedReceipt.cashier}</strong>
                </div>
                <div className="erp-kv-row">
                  <span>Payment Method</span>
                  <strong>{selectedReceipt.paymentMethod}</strong>
                </div>
                <div className="erp-kv-row">
                  <span>VAT (15% Incl.)</span>
                  <strong>{selectedReceipt.vat}</strong>
                </div>
                <div className="erp-kv-row">
                  <span>Total Paid</span>
                  <strong>{selectedReceipt.total}</strong>
                </div>
              </div>
            </div>
            <div className="erp-page-actions" style={{ marginTop: 14 }}>
              <button
                type="button"
                className="erp-btn erp-btn-primary erp-btn-sm"
                onClick={() => setToastMsg(`Sent ${selectedReceipt.id} to thermal printer.`)}
              >
                Reprint Receipt
              </button>
            </div>
          </aside>
        )}
      </div>

      {showShiftModal && (
        <div
          className="erp-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="shift-modal-title"
        >
          <button
            type="button"
            className="erp-modal-scrim"
            aria-label="Close modal"
            onClick={() => setShowShiftModal(false)}
          />
          <form className="erp-modal-box" onSubmit={handleToggleShift}>
            <div className="erp-modal-head">
              <h2 id="shift-modal-title">
                {registerOpen ? 'Close POS Shift & Generate Z-Report' : 'Open POS Register Shift'}
              </h2>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setShowShiftModal(false)}
              >
                Close
              </button>
            </div>
            <p className="erp-page-sub">
              {registerOpen
                ? 'Confirm expected cash drawer balance of BDT 16,000 and post shift totals to Accounting.'
                : 'Initialize Counter 1 with opening float of BDT 15,000.'}
            </p>
            <div className="erp-page-actions">
              <button type="submit" className="erp-btn erp-btn-primary">
                {registerOpen ? 'Confirm Close Shift' : 'Open Shift'}
              </button>
              <button type="button" className="erp-btn" onClick={() => setShowShiftModal(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {showRefundModal && (
        <div
          className="erp-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ref-modal-title"
        >
          <button
            type="button"
            className="erp-modal-scrim"
            aria-label="Close modal"
            onClick={() => setShowRefundModal(false)}
          />
          <form className="erp-modal-box" onSubmit={handleRefund}>
            <div className="erp-modal-head">
              <h2 id="ref-modal-title">POS Return &amp; Refund</h2>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setShowRefundModal(false)}
              >
                Close
              </button>
            </div>
            <div className="erp-form-grid">
              <label className="erp-form-field">
                <span>Receipt Number</span>
                <select value={refundId} onChange={(e) => setRefundId(e.target.value)}>
                  {receipts
                    .filter((r) => r.status === 'Completed')
                    .map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.id} ({r.total})
                      </option>
                    ))}
                </select>
              </label>
              <label className="erp-form-field">
                <span>Reason</span>
                <input
                  type="text"
                  required
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                />
              </label>
            </div>
            <div className="erp-page-actions">
              <button type="submit" className="erp-btn erp-btn-danger">
                Issue Refund
              </button>
              <button type="button" className="erp-btn" onClick={() => setShowRefundModal(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </ErpShell>
  );
}
