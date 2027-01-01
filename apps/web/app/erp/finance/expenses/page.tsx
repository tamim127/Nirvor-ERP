'use client';

import Link from 'next/link';
import { type FormEvent, useState } from 'react';
import { ErpShell } from '../../erp-shell';
import '../../erp.css';
import '../../erp-modules.css';
import '../../erp-stage2-fin.css';

type ExpenseStatus = 'Approved' | 'Pending' | 'Rejected';

interface ExpenseItem {
  id: string;
  date: string;
  title: string;
  category: string;
  branch: string;
  amount: string;
  vatIncluded: string;
  status: ExpenseStatus;
}

const INITIAL_EXPENSES: ExpenseItem[] = [
  {
    id: 'EXP-2026-094',
    date: 'Nov 30, 2026',
    title: 'Gulshan Head Office Rent',
    category: 'Rent & Facility',
    branch: 'Head Office (Dhaka)',
    amount: 'BDT 1,20,000',
    vatIncluded: 'BDT 18,000',
    status: 'Approved',
  },
  {
    id: 'EXP-2026-093',
    date: 'Nov 29, 2026',
    title: 'Chattogram Fleet Fuel & Delivery',
    category: 'Logistics',
    branch: 'Chattogram Branch',
    amount: 'BDT 38,500',
    vatIncluded: 'BDT 5,022',
    status: 'Pending',
  },
  {
    id: 'EXP-2026-092',
    date: 'Nov 28, 2026',
    title: 'Cloud Infrastructure & SMS Gateway',
    category: 'IT & Software',
    branch: 'Head Office (Dhaka)',
    amount: 'BDT 42,000',
    vatIncluded: 'BDT 6,300',
    status: 'Pending',
  },
  {
    id: 'EXP-2026-091',
    date: 'Nov 26, 2026',
    title: 'DESCO Electricity & Fiber Internet',
    category: 'Utilities',
    branch: 'Head Office (Dhaka)',
    amount: 'BDT 68,000',
    vatIncluded: 'BDT 3,400',
    status: 'Approved',
  },
];

const AR_AGING = [
  {
    bucket: 'Current (0–30 days)',
    amount: 'BDT 44,20,000',
    count: '18 invoices',
  },
  { bucket: '31–60 days', amount: 'BDT 15,80,000', count: '6 invoices' },
  { bucket: '61–90 days', amount: 'BDT 5,90,000', count: '3 invoices' },
  { bucket: '90+ days overdue', amount: 'BDT 2,50,000', count: '2 invoices' },
];

const AP_AGING = [
  { bucket: 'Current (0–30 days)', amount: 'BDT 28,90,000', count: '11 bills' },
  { bucket: '31–60 days', amount: 'BDT 9,40,000', count: '4 bills' },
  { bucket: '61–90 days', amount: 'BDT 3,80,000', count: '2 bills' },
  { bucket: '90+ days overdue', amount: 'BDT 0', count: '0 bills' },
];

function expenseBadge(status: ExpenseStatus): string {
  if (status === 'Approved') return 'erp-badge erp-badge-success';
  if (status === 'Rejected') return 'erp-badge erp-badge-danger';
  return 'erp-badge erp-badge-warning';
}

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<ExpenseItem[]>(INITIAL_EXPENSES);
  const [activeTab, setActiveTab] = useState<'expenses' | 'aging' | 'vat'>('expenses');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Utilities');
  const [newBranch, setNewBranch] = useState('Head Office (Dhaka)');
  const [newAmount, setNewAmount] = useState('25,000');

  const handleStatusChange = (id: string, status: ExpenseStatus) => {
    setExpenses((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
    setToastMsg(`Expense ${id} marked as ${status}.`);
  };

  const handleCreateExpense = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!newTitle.trim()) return;
    const nextNum = 95 + expenses.length - INITIAL_EXPENSES.length;
    const created: ExpenseItem = {
      id: `EXP-2026-0${nextNum}`,
      date: 'Dec 01, 2026',
      title: newTitle.trim(),
      category: newCategory,
      branch: newBranch,
      amount: `BDT ${newAmount}`,
      vatIncluded: 'BDT 3,750',
      status: 'Pending',
    };
    setExpenses((prev) => [created, ...prev]);
    setNewTitle('');
    setShowCreateModal(false);
    setToastMsg(`Submitted ${created.id} for approval.`);
  };

  return (
    <ErpShell searchPlaceholder="Search expense voucher, category, or VAT return...">
      <nav className="erp-breadcrumb" aria-label="Breadcrumb">
        <Link href="/erp/finance">Accounting</Link>
        <span aria-hidden="true">&gt;</span>
        <span>Expenses, Aging &amp; Bangladesh VAT</span>
      </nav>

      <header className="erp-page-head">
        <div>
          <h1 className="erp-page-title">Expenses, AR/AP Aging &amp; VAT Center</h1>
          <p className="erp-page-sub">
            Approve operating expenses, monitor receivable/payable aging, and track 15% Bangladesh
            VAT.
          </p>
        </div>
        <div className="erp-page-actions">
          <button
            type="button"
            className="erp-btn erp-btn-primary"
            onClick={() => setShowCreateModal(true)}
          >
            + Create Expense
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

      {/* 4 KPIs */}
      <section className="erp-kpi-grid-4" aria-label="Expense and VAT metrics">
        <div className="erp-kpi-card">
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Total Expenses (MTD)</div>
            <div className="erp-kpi-value">BDT 2,68,500</div>
            <div className="erp-kpi-trend">Within budget</div>
          </div>
        </div>
        <div className="erp-kpi-card erp-kpi-card-warn">
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Pending Approvals</div>
            <div className="erp-kpi-value">
              {expenses.filter((e) => e.status === 'Pending').length}
            </div>
            <div className="erp-kpi-trend">Needs review</div>
          </div>
        </div>
        <div className="erp-kpi-card">
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">AR Overdue (&gt;30d)</div>
            <div className="erp-kpi-value">BDT 24,20,000</div>
            <div className="erp-kpi-trend">11 open invoices</div>
          </div>
        </div>
        <div className="erp-kpi-card">
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Net VAT Payable (15%)</div>
            <div className="erp-kpi-value">BDT 6,45,000</div>
            <div className="erp-kpi-trend">Mushak-9.1 ready</div>
          </div>
        </div>
      </section>

      <div className="erp-subtabs" role="tablist" aria-label="Expense and VAT tabs">
        {(
          [
            { id: 'expenses', label: 'Expense Directory' },
            { id: 'aging', label: 'AR / AP Aging' },
            { id: 'vat', label: 'Bangladesh VAT Center (15%)' },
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

      {activeTab === 'expenses' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Expense Directory</h2>
          </div>
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">Date</th>
                  <th scope="col">Expense Title</th>
                  <th scope="col">Category</th>
                  <th scope="col">Branch</th>
                  <th scope="col">Amount</th>
                  <th scope="col">VAT (15%)</th>
                  <th scope="col">Status</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((exp) => (
                  <tr key={exp.id}>
                    <td>
                      <strong>{exp.id}</strong>
                    </td>
                    <td>{exp.date}</td>
                    <td>{exp.title}</td>
                    <td>{exp.category}</td>
                    <td>{exp.branch}</td>
                    <td>
                      <strong>{exp.amount}</strong>
                    </td>
                    <td>{exp.vatIncluded}</td>
                    <td>
                      <span className={expenseBadge(exp.status)}>{exp.status}</span>
                    </td>
                    <td>
                      {exp.status === 'Pending' ? (
                        <div className="erp-leave-actions">
                          <button
                            type="button"
                            className="erp-btn erp-btn-primary erp-btn-sm"
                            onClick={() => handleStatusChange(exp.id, 'Approved')}
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            className="erp-btn erp-btn-danger erp-btn-sm"
                            onClick={() => handleStatusChange(exp.id, 'Rejected')}
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="erp-list-sub">Reviewed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="erp-mobile-cards">
            {expenses.map((exp) => (
              <div key={exp.id} className="erp-leave-card">
                <div className="erp-leave-top">
                  <div>
                    <div className="erp-list-title">{exp.title}</div>
                    <div className="erp-list-sub">
                      {exp.id} • {exp.category} • {exp.amount}
                    </div>
                  </div>
                  <span className={expenseBadge(exp.status)}>{exp.status}</span>
                </div>
                {exp.status === 'Pending' && (
                  <div className="erp-leave-actions">
                    <button
                      type="button"
                      className="erp-btn erp-btn-primary erp-btn-sm"
                      onClick={() => handleStatusChange(exp.id, 'Approved')}
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      className="erp-btn erp-btn-danger erp-btn-sm"
                      onClick={() => handleStatusChange(exp.id, 'Rejected')}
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

      {activeTab === 'aging' && (
        <div className="erp-s2-two-col">
          <div className="erp-card">
            <div className="erp-card-head">
              <h2 className="erp-card-title">Accounts Receivable (AR) Aging</h2>
              <span className="erp-badge erp-badge-info">Total: BDT 68,40,000</span>
            </div>
            <div className="erp-s2-two-col">
              {AR_AGING.map((b) => (
                <div key={b.bucket} className="erp-aging-bucket">
                  <small>{b.bucket}</small>
                  <strong>{b.amount}</strong>
                  <span className="erp-list-sub">{b.count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="erp-card">
            <div className="erp-card-head">
              <h2 className="erp-card-title">Accounts Payable (AP) Aging</h2>
              <span className="erp-badge erp-badge-warning">Total: BDT 42,10,000</span>
            </div>
            <div className="erp-s2-two-col">
              {AP_AGING.map((b) => (
                <div key={b.bucket} className="erp-aging-bucket">
                  <small>{b.bucket}</small>
                  <strong>{b.amount}</strong>
                  <span className="erp-list-sub">{b.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'vat' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">
              Bangladesh VAT Return Summary (Mushak-9.1 • 15% Standard)
            </h2>
            <span className="erp-badge erp-badge-success">Nov 2026 Filing</span>
          </div>
          <div className="erp-vat-box">
            <div className="erp-kv-list">
              <div className="erp-kv-row">
                <span>Taxable Sales (15% Output VAT)</span>
                <strong>BDT 1,08,20,000</strong>
              </div>
              <div className="erp-kv-row">
                <span>Output VAT Collected (15%)</span>
                <strong>BDT 16,23,000</strong>
              </div>
              <div className="erp-kv-row">
                <span>Input VAT Credit on Purchases (Mushak-6.3)</span>
                <strong>- BDT 9,78,000</strong>
              </div>
            </div>
            <div className="erp-bank-total-row">
              <span>Net VAT Payable to NBR</span>
              <span>BDT 6,45,000</span>
            </div>
          </div>
        </div>
      )}

      {showCreateModal && (
        <div
          className="erp-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="exp-modal-title"
        >
          <button
            type="button"
            className="erp-modal-scrim"
            aria-label="Close modal"
            onClick={() => setShowCreateModal(false)}
          />
          <form className="erp-modal-box" onSubmit={handleCreateExpense}>
            <div className="erp-modal-head">
              <h2 id="exp-modal-title">Create Expense</h2>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setShowCreateModal(false)}
              >
                Close
              </button>
            </div>
            <div className="erp-form-grid">
              <label className="erp-form-field">
                <span>Expense Title</span>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Courier & Logistics Fee"
                />
              </label>
              <label className="erp-form-field">
                <span>Category</span>
                <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)}>
                  <option value="Utilities">Utilities</option>
                  <option value="Logistics">Logistics</option>
                  <option value="Rent & Facility">Rent &amp; Facility</option>
                  <option value="IT & Software">IT &amp; Software</option>
                </select>
              </label>
              <label className="erp-form-field">
                <span>Branch</span>
                <select value={newBranch} onChange={(e) => setNewBranch(e.target.value)}>
                  <option value="Head Office (Dhaka)">Head Office (Dhaka)</option>
                  <option value="Chattogram Branch">Chattogram Branch</option>
                  <option value="Sylhet Branch">Sylhet Branch</option>
                </select>
              </label>
              <label className="erp-form-field">
                <span>Amount (BDT)</span>
                <input
                  type="text"
                  required
                  value={newAmount}
                  onChange={(e) => setNewAmount(e.target.value)}
                />
              </label>
            </div>
            <div className="erp-page-actions">
              <button type="submit" className="erp-btn erp-btn-primary">
                Submit Expense
              </button>
              <button type="button" className="erp-btn" onClick={() => setShowCreateModal(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </ErpShell>
  );
}
