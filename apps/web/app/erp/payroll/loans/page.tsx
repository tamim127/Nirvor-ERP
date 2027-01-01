'use client';

import Link from 'next/link';
import { type FormEvent, useState } from 'react';
import { ErpShell } from '../../erp-shell';
import '../../erp.css';
import '../../erp-modules.css';
import '../../erp-stage2-fin.css';
import '../../erp-stage5-fin.css';

interface EmployeeLoan {
  id: string;
  employee: string;
  type: string;
  principal: string;
  monthlyInstallment: string;
  remaining: string;
  status: 'Active' | 'Settled';
}

const INITIAL_LOANS: EmployeeLoan[] = [
  {
    id: 'LN-2026-08',
    employee: 'Arif Hossain (EMP-005)',
    type: 'Festival & Emergency Advance',
    principal: 'BDT 30,000',
    monthlyInstallment: 'BDT 5,000',
    remaining: 'BDT 15,000',
    status: 'Active',
  },
  {
    id: 'LN-2026-05',
    employee: 'Jahid Ahmed (EMP-008)',
    type: 'Laptop / Equipment Loan',
    principal: 'BDT 48,000',
    monthlyInstallment: 'BDT 4,000',
    remaining: 'BDT 0',
    status: 'Settled',
  },
];

const APPROVAL_QUEUE = [
  {
    runId: 'PR-2026-11',
    period: 'November 2026',
    amount: 'BDT 24,80,000',
    submittedBy: 'Nusrat Jahan',
  },
];

const RECONCILIATION_ITEMS = [
  { metric: 'Previous Month Net Payroll (Oct 2026)', amount: 'BDT 24,43,000' },
  { metric: 'New Hires & Increments (+6 staff)', amount: '+ BDT 52,000' },
  { metric: 'Loan & Tax Adjustments', amount: '- BDT 15,000' },
  { metric: 'Current Month Net Payroll (Nov 2026)', amount: 'BDT 24,80,000' },
];

const HISTORY_ARCHIVE = [
  {
    period: 'October 2026',
    run: 'PR-2026-10',
    staff: 244,
    net: 'BDT 24,43,000',
    bank: 'DBBL BEFTN',
  },
  {
    period: 'September 2026',
    run: 'PR-2026-09',
    staff: 241,
    net: 'BDT 24,05,000',
    bank: 'DBBL BEFTN',
  },
  {
    period: 'August 2026',
    run: 'PR-2026-08',
    staff: 238,
    net: 'BDT 23,70,000',
    bank: 'DBBL BEFTN',
  },
];

export default function PayrollLoansPage() {
  const [activeTab, setActiveTab] = useState<'loans' | 'approval' | 'recon' | 'history'>('loans');
  const [loans, setLoans] = useState<EmployeeLoan[]>(INITIAL_LOANS);
  const [showLoanModal, setShowLoanModal] = useState(false);
  const [approvedRun, setApprovedRun] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const [empName, setEmpName] = useState('');
  const [loanType, setLoanType] = useState('Salary Advance');
  const [principal, setPrincipal] = useState('20,000');
  const [installment, setInstallment] = useState('5,000');

  const handleIssueLoan = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!empName.trim()) return;
    const created: EmployeeLoan = {
      id: `LN-2026-0${loans.length + 9}`,
      employee: empName.trim(),
      type: loanType,
      principal: `BDT ${principal}`,
      monthlyInstallment: `BDT ${installment}`,
      remaining: `BDT ${principal}`,
      status: 'Active',
    };
    setLoans((prev) => [created, ...prev]);
    setEmpName('');
    setShowLoanModal(false);
    setToastMsg(`Issued loan ${created.id} to ${created.employee}.`);
  };

  return (
    <ErpShell searchPlaceholder="Search employee loan, payroll approval, or archive...">
      <nav className="erp-breadcrumb" aria-label="Breadcrumb">
        <Link href="/erp/payroll">Payroll</Link>
        <span aria-hidden="true">&gt;</span>
        <span>Loans, Approvals &amp; History</span>
      </nav>

      <header className="erp-page-head">
        <div>
          <h1 className="erp-page-title">Employee Loans, Payroll Approval &amp; History</h1>
          <p className="erp-page-sub">
            Issue staff advances with auto-deductions, approve monthly runs, and reconcile
            variances.
          </p>
        </div>
        <div className="erp-page-actions">
          <button
            type="button"
            className="erp-btn erp-btn-primary"
            onClick={() => setShowLoanModal(true)}
          >
            + Issue Loan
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

      <div className="erp-subtabs" role="tablist" aria-label="Payroll loans and approval tabs">
        {(
          [
            { id: 'loans', label: 'Employee Loans & Advances' },
            { id: 'approval', label: 'Payroll Approval Queue' },
            { id: 'recon', label: 'Payroll Reconciliation' },
            { id: 'history', label: 'Payroll History Archive' },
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

      {activeTab === 'loans' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Employee Loans &amp; Salary Advances</h2>
          </div>
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th scope="col">Loan ID</th>
                  <th scope="col">Employee</th>
                  <th scope="col">Type</th>
                  <th scope="col">Principal</th>
                  <th scope="col">Monthly EMI</th>
                  <th scope="col">Remaining</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {loans.map((l) => (
                  <tr key={l.id}>
                    <td>
                      <span className="erp-code-pill">{l.id}</span>
                    </td>
                    <td>
                      <strong>{l.employee}</strong>
                    </td>
                    <td>{l.type}</td>
                    <td>{l.principal}</td>
                    <td>{l.monthlyInstallment}</td>
                    <td>
                      <strong>{l.remaining}</strong>
                    </td>
                    <td>
                      <span
                        className={`erp-badge ${l.status === 'Active' ? 'erp-badge-info' : 'erp-badge-success'}`}
                      >
                        {l.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'approval' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Payroll Approval Queue</h2>
          </div>
          <div className="erp-list-stack">
            {APPROVAL_QUEUE.map((q) => (
              <div key={q.runId} className="erp-leave-card">
                <div className="erp-leave-top">
                  <div>
                    <div className="erp-list-title">
                      {q.runId} • {q.period} ({q.amount})
                    </div>
                    <div className="erp-list-sub">Submitted by {q.submittedBy}</div>
                  </div>
                  <span
                    className={`erp-badge ${approvedRun ? 'erp-badge-success' : 'erp-badge-warning'}`}
                  >
                    {approvedRun ? 'Approved' : 'Awaiting Sign-off'}
                  </span>
                </div>
                {!approvedRun && (
                  <div className="erp-leave-actions">
                    <button
                      type="button"
                      className="erp-btn erp-btn-primary erp-btn-sm"
                      onClick={() => {
                        setApprovedRun(true);
                        setToastMsg(`Approved ${q.runId} for bank disbursement.`);
                      }}
                    >
                      Approve Payroll Run
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'recon' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Month-over-Month Payroll Reconciliation</h2>
          </div>
          <div className="erp-kv-list">
            {RECONCILIATION_ITEMS.map((item) => (
              <div key={item.metric} className="erp-kv-row">
                <span>{item.metric}</span>
                <strong>{item.amount}</strong>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Payroll History Archive</h2>
          </div>
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th scope="col">Period</th>
                  <th scope="col">Run ID</th>
                  <th scope="col">Staff Paid</th>
                  <th scope="col">Net Disbursed</th>
                  <th scope="col">Channel</th>
                </tr>
              </thead>
              <tbody>
                {HISTORY_ARCHIVE.map((h) => (
                  <tr key={h.run}>
                    <td>
                      <strong>{h.period}</strong>
                    </td>
                    <td>
                      <span className="erp-code-pill">{h.run}</span>
                    </td>
                    <td>{h.staff}</td>
                    <td>
                      <strong>{h.net}</strong>
                    </td>
                    <td>{h.bank}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showLoanModal && (
        <div
          className="erp-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ln-modal-title"
        >
          <button
            type="button"
            className="erp-modal-scrim"
            aria-label="Close modal"
            onClick={() => setShowLoanModal(false)}
          />
          <form className="erp-modal-box" onSubmit={handleIssueLoan}>
            <div className="erp-modal-head">
              <h2 id="ln-modal-title">Issue Employee Loan / Advance</h2>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setShowLoanModal(false)}
              >
                Close
              </button>
            </div>
            <div className="erp-form-grid">
              <label className="erp-form-field">
                <span>Employee</span>
                <input
                  type="text"
                  required
                  value={empName}
                  onChange={(e) => setEmpName(e.target.value)}
                  placeholder="e.g., Sharmin Akter (EMP-004)"
                />
              </label>
              <label className="erp-form-field">
                <span>Loan Type</span>
                <select value={loanType} onChange={(e) => setLoanType(e.target.value)}>
                  <option value="Salary Advance">Salary Advance</option>
                  <option value="Festival & Emergency Advance">
                    Festival &amp; Emergency Advance
                  </option>
                  <option value="Laptop / Equipment Loan">Laptop / Equipment Loan</option>
                </select>
              </label>
              <label className="erp-form-field">
                <span>Principal Amount (BDT)</span>
                <input
                  type="text"
                  required
                  value={principal}
                  onChange={(e) => setPrincipal(e.target.value)}
                />
              </label>
              <label className="erp-form-field">
                <span>Monthly Deduction (BDT)</span>
                <input
                  type="text"
                  required
                  value={installment}
                  onChange={(e) => setInstallment(e.target.value)}
                />
              </label>
            </div>
            <div className="erp-page-actions">
              <button type="submit" className="erp-btn erp-btn-primary">
                Issue Loan
              </button>
              <button type="button" className="erp-btn" onClick={() => setShowLoanModal(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </ErpShell>
  );
}
