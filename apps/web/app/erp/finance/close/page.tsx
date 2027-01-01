'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ErpShell } from '../../erp-shell';
import '../../erp.css';
import '../../erp-modules.css';
import '../../erp-stage2-fin.css';
import '../../erp-stage5-fin.css';

interface CloseTask {
  id: string;
  task: string;
  owner: string;
  done: boolean;
}

const INITIAL_TASKS: CloseTask[] = [
  {
    id: 't1',
    task: 'Reconcile Dutch-Bangla & BRAC Bank Statements',
    owner: 'Rifat Karim',
    done: true,
  },
  {
    id: 't2',
    task: 'Post November Depreciation & Amortization',
    owner: 'Rifat Karim',
    done: true,
  },
  {
    id: 't3',
    task: 'Verify Mushak-9.1 15% VAT Return Totals',
    owner: 'Mithila Roy',
    done: true,
  },
  {
    id: 't4',
    task: 'Approve Final Payroll & TDS Journal Entries',
    owner: 'Nusrat Jahan',
    done: false,
  },
];

const CUSTOMER_RECEIPTS = [
  {
    id: 'RV-2026-0218',
    customer: 'Rupayan Group',
    method: 'BEFTN (DBBL)',
    amount: 'BDT 9,00,000',
    date: 'Nov 29, 2026',
  },
  {
    id: 'RV-2026-0217',
    customer: 'Delta Pharma',
    method: 'Cheque Cleared',
    amount: 'BDT 5,40,000',
    date: 'Nov 25, 2026',
  },
];

const VENDOR_BATCHES = [
  {
    batch: 'PAY-2026-11B',
    vendors: '4 suppliers',
    method: 'BEFTN Batch',
    total: 'BDT 11,40,000',
    status: 'Ready',
  },
  {
    batch: 'PAY-2026-11A',
    vendors: '6 suppliers',
    method: 'RTGS',
    total: 'BDT 16,20,000',
    status: 'Disbursed',
  },
];

export default function FinanceClosePage() {
  const [activeTab, setActiveTab] = useState<'close' | 'cashflow' | 'receipts' | 'batches'>(
    'close',
  );
  const [tasks, setTasks] = useState<CloseTask[]>(INITIAL_TASKS);
  const [periodLocked, setPeriodLocked] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const toggleTask = (id: string) => {
    if (periodLocked) return;
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const allDone = tasks.every((t) => t.done);

  return (
    <ErpShell searchPlaceholder="Search close task, cash flow line, receipt, or payment batch...">
      <nav className="erp-breadcrumb" aria-label="Breadcrumb">
        <Link href="/erp/finance">Accounting</Link>
        <span aria-hidden="true">&gt;</span>
        <span>Period Close &amp; Cash Flow</span>
      </nav>

      <header className="erp-page-head">
        <div>
          <h1 className="erp-page-title">Financial Period Close &amp; Cash Flow</h1>
          <p className="erp-page-sub">
            Complete month-end close checklists, review cash flow statements, and disburse vendor
            batches.
          </p>
        </div>
        <div className="erp-page-actions">
          <button
            type="button"
            className={`erp-btn ${periodLocked ? '' : 'erp-btn-primary'}`}
            onClick={() => {
              setPeriodLocked((prev) => !prev);
              setToastMsg(
                periodLocked
                  ? 'Reopened November 2026 fiscal period.'
                  : 'Locked November 2026 fiscal period.',
              );
            }}
          >
            {periodLocked ? 'Unlock Period' : 'Lock Fiscal Period (Nov 2026)'}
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

      <div className="erp-subtabs" role="tablist" aria-label="Period close tabs">
        {(
          [
            { id: 'close', label: 'Period Close Checklist' },
            { id: 'cashflow', label: 'Cash Flow Statement' },
            { id: 'receipts', label: 'Customer Receipts' },
            { id: 'batches', label: 'Vendor Payment Batches' },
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

      {activeTab === 'close' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <div>
              <h2 className="erp-card-title">November 2026 Close Checklist</h2>
              <p className="erp-page-sub">
                {tasks.filter((t) => t.done).length} of {tasks.length} steps completed
              </p>
            </div>
            <span
              className={`erp-badge ${periodLocked ? 'erp-badge-success' : allDone ? 'erp-badge-info' : 'erp-badge-warning'}`}
            >
              {periodLocked ? 'Period Locked' : allDone ? 'Ready to Lock' : 'In Progress'}
            </span>
          </div>
          <div className="erp-list-stack">
            {tasks.map((t) => (
              <div key={t.id} className="erp-s5-check-item">
                <div className="erp-s5-check-left">
                  <button
                    type="button"
                    className={`erp-s5-check-btn ${t.done ? 'is-done' : ''}`}
                    onClick={() => toggleTask(t.id)}
                  >
                    {t.done ? '✓ Done' : 'Mark Done'}
                  </button>
                  <div>
                    <div className="erp-list-title">{t.task}</div>
                    <div className="erp-list-sub">Owner: {t.owner}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'cashflow' && (
        <div className="erp-s5-three-col">
          <div className="erp-card">
            <div className="erp-card-head">
              <h2 className="erp-card-title">Operating Activities</h2>
            </div>
            <div className="erp-kv-list">
              <div className="erp-kv-row">
                <span>Net Income</span>
                <strong>BDT 56,90,000</strong>
              </div>
              <div className="erp-kv-row">
                <span>Depreciation Add-back</span>
                <strong>+ BDT 9,40,000</strong>
              </div>
              <div className="erp-bank-total-row">
                <span>Net Operating Cash</span>
                <span>BDT 66,30,000</span>
              </div>
            </div>
          </div>

          <div className="erp-card">
            <div className="erp-card-head">
              <h2 className="erp-card-title">Investing Activities</h2>
            </div>
            <div className="erp-kv-list">
              <div className="erp-kv-row">
                <span>Warehouse Equipment</span>
                <strong>- BDT 14,50,000</strong>
              </div>
              <div className="erp-kv-row">
                <span>IT Hardware Purchase</span>
                <strong>- BDT 4,20,000</strong>
              </div>
              <div className="erp-bank-total-row">
                <span>Net Investing Cash</span>
                <span>- BDT 18,70,000</span>
              </div>
            </div>
          </div>

          <div className="erp-card">
            <div className="erp-card-head">
              <h2 className="erp-card-title">Financing Activities</h2>
            </div>
            <div className="erp-kv-list">
              <div className="erp-kv-row">
                <span>Working Capital Loan Repaid</span>
                <strong>- BDT 8,00,000</strong>
              </div>
              <div className="erp-kv-row">
                <span>Owner Drawings</span>
                <strong>BDT 0</strong>
              </div>
              <div className="erp-bank-total-row">
                <span>Net Financing Cash</span>
                <span>- BDT 8,00,000</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'receipts' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Customer Receipts</h2>
          </div>
          <div className="erp-list-stack">
            {CUSTOMER_RECEIPTS.map((r) => (
              <div key={r.id} className="erp-list-row">
                <div>
                  <div className="erp-list-title">
                    {r.id} • {r.customer}
                  </div>
                  <div className="erp-list-sub">
                    {r.method} • {r.date}
                  </div>
                </div>
                <strong className="erp-tabular">{r.amount}</strong>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'batches' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Vendor Payment Batches</h2>
          </div>
          <div className="erp-list-stack">
            {VENDOR_BATCHES.map((b) => (
              <div key={b.batch} className="erp-list-row">
                <div>
                  <div className="erp-list-title">
                    {b.batch} • {b.vendors} ({b.method})
                  </div>
                  <div className="erp-list-sub">{b.total}</div>
                </div>
                <span
                  className={`erp-badge ${b.status === 'Disbursed' ? 'erp-badge-success' : 'erp-badge-info'}`}
                >
                  {b.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </ErpShell>
  );
}
